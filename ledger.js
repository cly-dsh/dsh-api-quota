/**
 * Pure balance normalization and local observation history.
 *
 * The DeepSeek platform exposes wallet balances, not an itemized bill. The
 * history here therefore records what this plugin observed locally; it never
 * claims to be a server-side billing statement.
 */

export const LEDGER_VERSION = 1
export const MAX_SAMPLES = 240
export const MAX_EVENTS = 30

/** @param {unknown} value @returns {number | null} */
export function finiteNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

/** Keep currency amounts precise enough for cent-level comparisons. */
export function roundAmount(value) {
  if (!Number.isFinite(value)) return 0
  const rounded = Math.round(value * 1_000_000) / 1_000_000
  return Object.is(rounded, -0) ? 0 : rounded
}

/** Local calendar day, in the same timezone as the Host process. */
export function localDayKey(timestamp) {
  const date = new Date(timestamp)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function normalizeCurrency(value) {
  if (typeof value !== 'string') return null
  const currency = value.trim().toUpperCase()
  return /^[A-Z]{3}$/.test(currency) ? currency : null
}

function validSource(value) {
  return value === 'account' || value === 'api-key' ? value : null
}

function finalizeWallets(accumulator) {
  const wallets = []
  for (const item of accumulator.values()) {
    const normal = roundAmount(item.normal)
    const bonus = roundAmount(item.bonus)
    wallets.push({
      currency: item.currency,
      total: roundAmount(item.total),
      normal,
      bonus,
    })
  }
  return wallets
}

function addWallet(accumulator, currency, total, normal, bonus) {
  const current = accumulator.get(currency) ?? {
    currency,
    total: 0,
    normal: 0,
    bonus: 0,
  }
  current.total += total
  current.normal += normal
  current.bonus += bonus
  accumulator.set(currency, current)
}

/**
 * Convert the account service's sanitized wallet projection to plain totals.
 * @param {{ value?: unknown, bonusWallets?: unknown } | null | undefined} balance
 */
export function normalizeAccountWallets(balance) {
  const accumulator = new Map()
  const normals = Array.isArray(balance?.value) ? balance.value : []
  const bonuses = Array.isArray(balance?.bonusWallets) ? balance.bonusWallets : []
  for (const wallet of normals) {
    const currency = normalizeCurrency(wallet?.currency)
    const amount = finiteNumber(wallet?.balance)
    if (currency !== null && amount !== null) addWallet(accumulator, currency, amount, amount, 0)
  }
  for (const wallet of bonuses) {
    const currency = normalizeCurrency(wallet?.currency)
    const amount = finiteNumber(wallet?.balance)
    if (currency !== null && amount !== null) addWallet(accumulator, currency, amount, 0, amount)
  }
  return finalizeWallets(accumulator)
}

/**
 * Convert DeepSeek's /user/balance response. The official API supplies the
 * total and the two component balances; missing components count as zero.
 * @param {unknown} body
 */
export function normalizeApiKeyWallets(body) {
  const accumulator = new Map()
  const infos = Array.isArray(body?.balance_infos) ? body.balance_infos : []
  for (const info of infos) {
    const currency = normalizeCurrency(info?.currency)
    if (currency === null) continue
    const normal = finiteNumber(info?.topped_up_balance)
    const bonus = finiteNumber(info?.granted_balance)
    const reportedTotal = finiteNumber(info?.total_balance)
    if (normal === null && bonus === null && reportedTotal === null) continue
    const safeNormal = normal ?? 0
    const safeBonus = bonus ?? 0
    addWallet(accumulator, currency, reportedTotal ?? safeNormal + safeBonus, safeNormal, safeBonus)
  }
  return finalizeWallets(accumulator)
}

function normalizeStoredWallet(wallet) {
  if (wallet === null || typeof wallet !== 'object') return null
  const currency = normalizeCurrency(wallet.currency)
  const total = finiteNumber(wallet.total)
  if (currency === null || total === null) return null
  return {
    currency,
    total: roundAmount(total),
    normal: roundAmount(finiteNumber(wallet.normal) ?? 0),
    bonus: roundAmount(finiteNumber(wallet.bonus) ?? 0),
  }
}

export function emptyLedger() {
  return {
    version: LEDGER_VERSION,
    last: null,
    wallets: [],
    samples: [],
    events: [],
    primaryCurrency: null,
    dayKey: null,
    dayOpening: null,
    dayOpeningAt: null,
    updatedAt: null,
  }
}

/**
 * Read back only the fields this plugin owns. A corrupt or older file starts
 * a fresh observation history instead of breaking the dashboard.
 */
export function normalizeLedger(raw) {
  if (raw === null || typeof raw !== 'object' || raw.version !== LEDGER_VERSION) return emptyLedger()

  const storedLast = raw.last !== null && typeof raw.last === 'object' ? raw.last : null
  const currency = normalizeCurrency(storedLast?.currency)
  const total = finiteNumber(storedLast?.total)
  let last = null
  if (currency !== null && total !== null) {
    last = {
      currency,
      total: roundAmount(total),
      normal: roundAmount(finiteNumber(storedLast.normal) ?? 0),
      bonus: roundAmount(finiteNumber(storedLast.bonus) ?? 0),
      source: validSource(storedLast.source),
      at: finiteNumber(storedLast.at) ?? 0,
    }
  }

  const wallets = []
  for (const wallet of Array.isArray(raw.wallets) ? raw.wallets : []) {
    const normalized = normalizeStoredWallet(wallet)
    if (normalized !== null) wallets.push(normalized)
  }
  if (last !== null && !wallets.some(wallet => wallet.currency === last.currency)) {
    wallets.push({ currency: last.currency, total: last.total, normal: last.normal, bonus: last.bonus })
  }

  const samples = []
  for (const sample of Array.isArray(raw.samples) ? raw.samples : []) {
    const at = finiteNumber(sample?.at)
    const amount = finiteNumber(sample?.total)
    if (at !== null && amount !== null) samples.push({ at, total: roundAmount(amount) })
  }

  const events = []
  for (const event of Array.isArray(raw.events) ? raw.events : []) {
    const at = finiteNumber(event?.at)
    const before = finiteNumber(event?.before)
    const after = finiteNumber(event?.after)
    const delta = finiteNumber(event?.delta)
    if (at !== null && before !== null && after !== null && delta !== null) {
      events.push({ at, before: roundAmount(before), after: roundAmount(after), delta: roundAmount(delta) })
    }
  }

  const updatedAt = finiteNumber(raw.updatedAt) ?? last?.at ?? null
  if (last !== null && !(last.at > 0)) last.at = updatedAt ?? 0

  return {
    version: LEDGER_VERSION,
    last,
    wallets,
    samples: samples.slice(-MAX_SAMPLES),
    events: events.slice(-MAX_EVENTS),
    primaryCurrency: last?.currency ?? normalizeCurrency(raw.primaryCurrency),
    dayKey: typeof raw.dayKey === 'string' ? raw.dayKey : null,
    dayOpening: finiteNumber(raw.dayOpening),
    dayOpeningAt: finiteNumber(raw.dayOpeningAt),
    updatedAt,
  }
}

/**
 * Fold one successful balance reading into the observation ledger.
 * Returns the selected primary wallet, or null when no wallet exists.
 */
export function recordBalanceObservation(ledger, { source, wallets, now }) {
  if (!Array.isArray(wallets) || wallets.length === 0) return null
  const primary = wallets.find(wallet => wallet.currency === 'CNY') ?? wallets[0]
  if (primary === undefined) return null

  const previous = ledger.last
  const sameSeries = previous !== null
    && previous.currency === primary.currency
    && previous.source === source

  if (!sameSeries) {
    ledger.samples = []
    ledger.events = []
  } else {
    const delta = roundAmount(primary.total - previous.total)
    if (delta !== 0) {
      ledger.events.push({
        at: now,
        before: previous.total,
        after: primary.total,
        delta,
      })
      if (ledger.events.length > MAX_EVENTS) ledger.events = ledger.events.slice(-MAX_EVENTS)
    }
  }

  const day = localDayKey(now)
  if (!sameSeries || ledger.dayKey !== day || ledger.dayOpening === null) {
    ledger.dayKey = day
    ledger.dayOpening = primary.total
    ledger.dayOpeningAt = now
  }

  ledger.primaryCurrency = primary.currency
  ledger.wallets = wallets.map(wallet => ({ ...wallet }))
  ledger.last = {
    currency: primary.currency,
    total: roundAmount(primary.total),
    normal: roundAmount(primary.normal),
    bonus: roundAmount(primary.bonus),
    source,
    at: now,
  }
  ledger.updatedAt = now
  ledger.samples.push({ at: now, total: roundAmount(primary.total) })
  if (ledger.samples.length > MAX_SAMPLES) ledger.samples = ledger.samples.slice(-MAX_SAMPLES)
  return primary
}
