/**
 * Host half of dsh-api-quota.
 *
 * The browser never receives an account token or an API key. The Host reads
 * the signed-in DeepSeek account through the official account service, or
 * falls back to DEEPSEEK_API_KEY through the credentials service, and exposes
 * only sanitized balances and local observations to its own same-origin UI.
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import {
  LEDGER_VERSION,
  emptyLedger,
  localDayKey,
  normalizeAccountWallets,
  normalizeApiKeyWallets,
  normalizeLedger,
  recordBalanceObservation,
  roundAmount,
} from './ledger.js'

/**
 * The browser route is registered on DSH's own web server. Waiting for that
 * host service is essential on a cold app start: an immediate ctx.get() can
 * run before the server has been activated, which would leave the route
 * unregistered until the next manual reload.
 */
export const inject = ['webServer']

const ROUTE_PATH = '/api-quota/state'
const PLUGIN_TAG = '[dsh-api-quota]'
const STORAGE_FOLDER = 'dsh-api-quota'
const LEDGER_FILE = 'ledger.json'

/** While a DSH page keeps polling the state route it refreshes at this cadence. */
const REFRESH_INTERVAL_MS = 15_000
/** A client is considered present briefly after its last state read; this
 *  covers request jitter and at most one already-scheduled refresh after a
 *  page becomes hidden, then upstream polling stops. */
const CLIENT_ACTIVE_MS = 10_000
/** A completed model turn can ask for one extra read, but never more often than this. */
const EVENT_MIN_GAP_MS = 3_000
/** Repeated failures back off up to this ceiling; a manual refresh bypasses the wait. */
const MAX_BACKOFF_MS = 120_000
const API_KEY_BALANCE_URL = 'https://api.deepseek.com/user/balance'
const API_KEY_TIMEOUT_MS = 12_000
const OFFICIAL_PLATFORM_LINKS = Object.freeze({
  usageUrl: 'https://platform.deepseek.com/usage',
  topUpUrl: 'https://platform.deepseek.com/top_up',
})

/** Keep only browser-safe HTTP(S) destinations for the two platform links. */
function safePlatformLinks(input) {
  const pick = (value, fallback) => {
    if (typeof value !== 'string') return fallback
    try {
      const url = new URL(value)
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return fallback
      return url.href
    } catch {
      return fallback
    }
  }
  return {
    usageUrl: pick(input?.usageUrl, OFFICIAL_PLATFORM_LINKS.usageUrl),
    topUpUrl: pick(input?.topUpUrl, OFFICIAL_PLATFORM_LINKS.topUpUrl),
  }
}

function readDshVersion() {
  try {
    const root = process.env.DSH_INSTALL_DIR
    if (!root) return '0.0.0'
    const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
    return typeof manifest.version === 'string' && manifest.version !== '' ? manifest.version : '0.0.0'
  } catch {
    return '0.0.0'
  }
}

const DSH_VERSION = readDshVersion()

function clientMetadata() {
  let locale = 'zh-CN'
  try {
    locale = Intl.DateTimeFormat().resolvedOptions().locale || locale
  } catch {
    // The balance endpoint does not depend on this header; keep a valid fallback.
  }
  return {
    version: DSH_VERSION,
    locale,
    timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
  }
}

function sendJson(res, status, payload) {
  if (res.writableEnded) return
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(JSON.stringify(payload))
}

export function apply(ctx) {
  let disposed = false
  let ledger = emptyLedger()
  let ready = Promise.resolve()
  let lastOutcome = null
  let platformLinks = { ...OFFICIAL_PLATFORM_LINKS }

  let refreshing = false
  let inflight = null
  let lastAttemptAt = 0
  let consecutiveFailures = 0
  let lastClientAccessAt = 0
  let nextAutomaticAt = 0

  let writeChain = Promise.resolve()

  const baseDir = join(process.env.DSH_HOME || join(homedir(), '.dsh'), 'storages', STORAGE_FOLDER)
  const ledgerPath = join(baseDir, LEDGER_FILE)

  ready = (async () => {
    try {
      const text = await readFile(ledgerPath, 'utf8')
      ledger = normalizeLedger(JSON.parse(text))
    } catch (error) {
      if (error?.code !== 'ENOENT') console.warn(`${PLUGIN_TAG} ignored an unreadable local history:`, error?.message ?? String(error))
      ledger = emptyLedger()
    }
  })()

  function persist() {
    const text = JSON.stringify(ledger, null, 2)
    writeChain = writeChain
      .catch(() => {})
      .then(async () => {
        await mkdir(baseDir, { recursive: true })
        const temporary = `${ledgerPath}.tmp`
        await writeFile(temporary, text, 'utf8')
        await rename(temporary, ledgerPath)
      })
      .catch(error => {
        console.warn(`${PLUGIN_TAG} could not save its local history:`, error?.message ?? String(error))
      })
    return writeChain
  }

  function retryDelay() {
    if (consecutiveFailures === 0) return REFRESH_INTERVAL_MS
    return Math.min(REFRESH_INTERVAL_MS * 2 ** consecutiveFailures, MAX_BACKOFF_MS)
  }

  /**
   * The account service already owns token handling, headers, timeouts and
   * schema validation. Reading from it avoids duplicating any of that work.
   */
  async function readBalance() {
    const account = ctx.get('deepseekAccount')
    let accountState = 'absent'

    if (account && typeof account.getState === 'function' && typeof account.getBalance === 'function') {
      try {
        const view = await account.getState()
        if (view?.links) platformLinks = safePlatformLinks(view.links)
        accountState = view?.status === 'credential-stored' ? 'signed-in' : 'signed-out'
      } catch (error) {
        accountState = 'failed'
        console.warn(`${PLUGIN_TAG} could not read the account state:`, error?.message ?? String(error))
      }
    }

    if (accountState === 'signed-in') {
      try {
        const balance = await account.getBalance(clientMetadata())
        if (balance === null) {
          accountState = 'signed-out'
        } else if (balance.status === 'ready') {
          const wallets = normalizeAccountWallets(balance)
          if (wallets.length === 0) return { kind: 'error', code: 'no-wallets' }
          return { kind: 'ready', source: 'account', wallets }
        } else {
          return { kind: 'error', code: 'balance-failed' }
        }
      } catch (error) {
        console.warn(`${PLUGIN_TAG} account balance request failed:`, error?.message ?? String(error))
        return { kind: 'error', code: 'request-failed' }
      }
    }

    // Fallback for a profile that is not signed in to a DeepSeek account but
    // has the official DeepSeek API key. The resolved secret stays in memory
    // for this single request and is never returned to the browser or stored.
    const credentials = ctx.get('credentials')
    if (credentials && typeof credentials.resolve === 'function') {
      let resolved
      try {
        resolved = await credentials.resolve('DEEPSEEK_API_KEY')
      } catch (error) {
        console.warn(`${PLUGIN_TAG} could not access the API key reference:`, error?.message ?? String(error))
      }
      if (typeof resolved?.value === 'string' && resolved.value !== '') {
        try {
          const response = await fetch(API_KEY_BALANCE_URL, {
            headers: {
              authorization: `Bearer ${resolved.value}`,
              accept: 'application/json',
            },
            signal: AbortSignal.timeout(API_KEY_TIMEOUT_MS),
          })
          if (!response.ok) {
            return {
              kind: 'error',
              code: response.status === 401 || response.status === 403 ? 'invalid-api-key' : 'balance-failed',
            }
          }
          const wallets = normalizeApiKeyWallets(await response.json())
          if (wallets.length === 0) return { kind: 'error', code: 'no-wallets' }
          return { kind: 'ready', source: 'api-key', wallets }
        } catch (error) {
          console.warn(`${PLUGIN_TAG} API-key balance request failed:`, error?.message ?? String(error))
          return { kind: 'error', code: 'request-failed' }
        }
      }
    }

    if (accountState === 'signed-out') return { kind: 'signed-out' }
    if (accountState === 'failed') return { kind: 'error', code: 'request-failed' }
    return { kind: 'unavailable', code: 'service-unavailable' }
  }

  function snapshot(now = Date.now()) {
    const hasData = ledger.last !== null && ledger.updatedAt !== null
    const outcome = lastOutcome
    let phase = outcome?.phase ?? 'loading'
    let error = outcome?.error ?? null
    let stale = false
    // A file restored from a previous run is not shown as current until this
    // process has actually checked the live source. If that check fails, the
    // cached amount is then shown explicitly as stale.
    let showData = outcome !== null && hasData

    if (outcome !== null) {
      if (outcome.phase === 'error') {
        if (hasData) {
          phase = 'ready'
          stale = true
          showData = true
        } else {
          showData = false
        }
      } else if (outcome.phase === 'ready') {
        showData = hasData
      } else {
        showData = false
      }
    }

    const last = showData ? ledger.last : null
    const today = showData
      && ledger.dayKey === localDayKey(now)
      && ledger.dayOpening !== null
      && ledger.dayOpeningAt !== null
      ? { delta: roundAmount(last.total - ledger.dayOpening), since: ledger.dayOpeningAt }
      : null
    const events = showData
      ? ledger.events.slice(-8).reverse().map(event => ({ ...event }))
      : []
    const samples = showData
      ? ledger.samples.slice(-240).map(sample => ({ ...sample }))
      : []
    const wallets = showData
      ? (outcome?.phase === 'ready' && Array.isArray(outcome.wallets) ? outcome.wallets : ledger.wallets).map(wallet => ({ ...wallet }))
      : []

    return {
      version: LEDGER_VERSION,
      phase,
      loading: refreshing,
      stale,
      source: showData
        ? (outcome?.phase === 'ready' && outcome.source ? outcome.source : ledger.last.source)
        : null,
      currency: last?.currency ?? null,
      total: last?.total ?? null,
      normal: last?.normal ?? null,
      bonus: last?.bonus ?? null,
      wallets,
      updatedAt: showData ? ledger.updatedAt : null,
      checkedAt: lastAttemptAt > 0 ? lastAttemptAt : null,
      events,
      samples,
      today,
      intervalMs: REFRESH_INTERVAL_MS,
      error: error === null ? null : { code: error.code },
      links: { ...platformLinks },
      serverNow: now,
    }
  }

  /**
   * Start (or join) one balance request. `force` is reserved for a manual
   * refresh and for the single follow-up after a model turn finishes.
   */
  function requestRefresh(force = false) {
    if (disposed) return Promise.resolve(null)
    if (inflight !== null) return inflight
    const now = Date.now()
    if (!force && lastAttemptAt !== 0 && now - lastAttemptAt < retryDelay()) return Promise.resolve(null)

    refreshing = true
    nextAutomaticAt = 0
    lastAttemptAt = now
    let task
    task = (async () => {
      try {
        await ready
        if (disposed) return snapshot()
        const outcome = await readBalance()
        if (disposed) return snapshot()

        if (outcome.kind === 'ready') {
          const wrote = recordBalanceObservation(ledger, {
            source: outcome.source,
            wallets: outcome.wallets,
            now: Date.now(),
          })
          if (wrote === null) {
            consecutiveFailures = Math.min(consecutiveFailures + 1, 8)
            lastOutcome = { phase: 'error', error: { code: 'no-wallets' }, source: null, wallets: [] }
          } else {
            consecutiveFailures = 0
            lastOutcome = {
              phase: 'ready',
              error: null,
              source: outcome.source,
              wallets: outcome.wallets,
            }
            await persist()
          }
        } else if (outcome.kind === 'signed-out') {
          consecutiveFailures = 0
          // A future sign-in must not be compared with observations from an
          // earlier one: the gap can contain top-ups or spending we did not
          // observe. Clear the saved snapshot too so a reload cannot surface
          // it as a balance while signed out.
          ledger = emptyLedger()
          await persist()
          lastOutcome = { phase: 'signed-out', error: null, source: null, wallets: [] }
        } else if (outcome.kind === 'unavailable') {
          consecutiveFailures = 0
          ledger = emptyLedger()
          await persist()
          lastOutcome = {
            phase: 'unavailable',
            error: { code: outcome.code ?? 'service-unavailable' },
            source: null,
            wallets: [],
          }
        } else {
          consecutiveFailures = Math.min(consecutiveFailures + 1, 8)
          lastOutcome = {
            phase: 'error',
            error: { code: outcome.code ?? 'balance-failed' },
            source: null,
            wallets: [],
          }
        }
      } catch (error) {
        consecutiveFailures = Math.min(consecutiveFailures + 1, 8)
        console.warn(`${PLUGIN_TAG} refresh failed:`, error?.message ?? String(error))
        lastOutcome = { phase: 'error', error: { code: 'request-failed' }, source: null, wallets: [] }
      } finally {
        refreshing = false
        if (inflight === task) inflight = null
      }
      return snapshot()
    })()
    inflight = task
    return task
  }

  function noteActivityForRefresh(delayMs) {
    if (disposed) return
    const now = Date.now()
    if (lastClientAccessAt === 0 || now - lastClientAccessAt > CLIENT_ACTIVE_MS) return
    // If the periodic read is already due, let that read handle it instead of
    // scheduling a second one immediately afterwards.
    if (lastAttemptAt === 0 || now - lastAttemptAt >= retryDelay()) return
    const due = Math.max(now + delayMs, lastAttemptAt + EVENT_MIN_GAP_MS)
    nextAutomaticAt = nextAutomaticAt === 0 ? due : Math.min(nextAutomaticAt, due)
  }

  function tick() {
    if (disposed || refreshing || inflight !== null) return
    const now = Date.now()
    if (now - lastClientAccessAt > CLIENT_ACTIVE_MS) {
      nextAutomaticAt = 0
      return
    }
    if (nextAutomaticAt !== 0 && now >= nextAutomaticAt) {
      if (lastAttemptAt === 0 || now - lastAttemptAt >= EVENT_MIN_GAP_MS) {
        void requestRefresh(true)
      }
      return
    }
    if (lastAttemptAt === 0 || now - lastAttemptAt >= retryDelay()) {
      nextAutomaticAt = 0
      void requestRefresh(false)
    }
  }

  ctx.effect(() => {
    const timer = setInterval(tick, 1_000)
    if (typeof timer.unref === 'function') timer.unref()
    return () => {
      disposed = true
      clearInterval(timer)
    }
  }, 'api-quota: refresh loop')

  ctx.effect(() => {
    const disposers = [
      ctx.on('agent/status', payload => {
        if (payload?.status === 'idle') noteActivityForRefresh(1_200)
      }),
      ctx.on('deepseek-account/signed-out', () => noteActivityForRefresh(0)),
      ctx.on('deepseek-account/session-expired', () => noteActivityForRefresh(0)),
      ctx.on('credentials/record-updated', () => noteActivityForRefresh(1_200)),
    ]
    return () => {
      for (const dispose of disposers) {
        try {
          dispose?.()
        } catch {
          // The context may already have released this listener.
        }
      }
    }
  }, 'api-quota: refresh hints')

  ctx.effect(() => {
    const server = ctx.get('webServer')
    if (!server || typeof server.register !== 'function') {
      console.warn(`${PLUGIN_TAG} the web server is unavailable; the quota dock has no data route`)
      return () => {}
    }
    return server.register({
      kind: 'exact',
      path: ROUTE_PATH,
      handler: async (req, res) => {
        try {
          lastClientAccessAt = Date.now()
          if (req.method === 'GET') {
            if (!refreshing && inflight === null && (lastAttemptAt === 0 || Date.now() - lastAttemptAt >= retryDelay())) {
              void requestRefresh(false)
            }
            await ready
            sendJson(res, 200, snapshot())
            return
          }
          if (req.method === 'POST') {
            await ready
            const result = await requestRefresh(true)
            sendJson(res, 200, result ?? snapshot())
            return
          }
          res.statusCode = 405
          res.setHeader('allow', 'GET, POST')
          res.setHeader('cache-control', 'no-store')
          res.end()
        } catch (error) {
          console.warn(`${PLUGIN_TAG} state route failed:`, error?.message ?? String(error))
          sendJson(res, 500, { error: { code: 'internal-error' } })
        }
      },
    })
  }, 'api-quota: state route')
}
