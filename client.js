window.__ModuleLoader__.load({
  id: 'dsh-api-quota',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'apiQuota'
    const ENDPOINT = '/api-quota/state'
    const POLL_IDLE_MS = 2000
    const POLL_LOADING_MS = 600

    const STRINGS = {
      zh: {
        title: 'API 余额',
        balance: 'API 余额',
        loadingShort: '正在读取…',
        signedOutShort: '未登录',
        unavailableShort: '暂不可用',
        panelTitle: 'DeepSeek API 额度',
        panelKicker: 'DEEPSEEK API 额度',
        refresh: '刷新余额',
        refreshing: '正在刷新…',
        retry: '重试',
        triggerTitle: '查看 API 额度详情',
        triggerAria: '查看 API 额度详情',
        triggerAriaBalance: '查看 API 额度详情，当前余额 {balance}',
        triggerAriaBalanceChange: '查看 API 额度详情，当前余额 {balance}，最近变化 {change}。',
        triggerAriaStatus: '查看 API 额度详情，当前状态：{status}。',
        triggerTitleChange: '最近变化 {change} · 点击查看额度详情',
        announcementChange: '余额变化：{change}',
        justNow: '刚刚',
        secondsAgo: '{seconds} 秒前',
        minutesAgo: '{minutes} 分钟前',
        hoursAgo: '{hours} 小时前',
        daysAgo: '{days} 天前',
        updatedAgo: '{time}更新',
        sourceAccount: 'DeepSeek 账户',
        sourceApiKey: 'DeepSeek API Key',
        todayChange: '今日净变化',
        sinceObserved: '本地自 {time} 起观测',
        rechargeBalance: '充值余额',
        bonusBalance: '赠送余额',
        trendTitle: '额度走势',
        trendSamples: '最近 {count} 次采样',
        recentChanges: '最近变化',
        noChanges: '暂未观测到余额变化。',
        chartAria: 'API 余额走势图：起点 {first}，当前 {last}，区间最低 {min}，最高 {max}。',
        platformLinksLabel: 'DeepSeek 开放平台',
        openUsage: '查看用量明细',
        openTopUp: '去充值',
        opensInNewTab: '（在新窗口打开）',
        openUsageTitle: '在 DeepSeek 开放平台查看用量明细',
        openTopUpTitle: '打开 DeepSeek 开放平台充值页面',
        errorBanner: '刷新失败，显示的是上次结果。',
        errorBannerReason: '刷新失败：{reason}显示的是上次结果。',
        signedOutTitle: '尚未登录 DeepSeek 账户',
        signedOutBody: '请到「设置 → 账户」登录，或配置 DEEPSEEK_API_KEY 后重试。',
        unavailableTitle: '没有可用的余额来源',
        unavailableBody: '请登录 DeepSeek 账户，或配置 DEEPSEEK_API_KEY 后重试。',
        hostErrorTitle: '额度面板暂时未连接',
        loadingTitle: '正在读取额度',
        loadingBody: '正在向 DeepSeek 查询当前余额…',
        errorTitle: '暂时无法读取额度',
        footnote: '当前页面可见时通常每 {seconds} 秒自动刷新，失败后会自动退避；页面隐藏后客户端停止轮询。变化按本机观测到的余额计算，刷新间隙的细小变化可能不会单独列出。',
        'error.balance-failed': 'DeepSeek 暂时没有返回余额，请稍后再试。',
        'error.request-failed': '余额请求失败，请检查网络后重试。',
        'error.invalid-api-key': 'DeepSeek 拒绝了 DEEPSEEK_API_KEY，请到「设置 → 模型」检查密钥。',
        'error.no-wallets': '账户没有返回可用的钱包余额。',
        'error.service-unavailable': '当前配置里没有可用的 DeepSeek 账户或 API Key。',
        'error.host-unreachable': '没能连到插件自带的本地数据通道，不需要另外启动服务。请稍后重试，或刷新页面。',
        'error.generic': '暂时无法读取余额。',
      },
      en: {
        title: 'API balance',
        balance: 'API balance',
        loadingShort: 'Reading…',
        signedOutShort: 'Not signed in',
        unavailableShort: 'Unavailable',
        panelTitle: 'DeepSeek API credit',
        panelKicker: 'DEEPSEEK API CREDIT',
        refresh: 'Refresh balance',
        refreshing: 'Refreshing…',
        retry: 'Retry',
        triggerTitle: 'View API credit details',
        triggerAria: 'View API credit details',
        triggerAriaBalance: 'View API credit details. Current balance {balance}.',
        triggerAriaBalanceChange: 'View API credit details. Current balance {balance}. Latest change {change}.',
        triggerAriaStatus: 'View API credit details. Status: {status}.',
        triggerTitleChange: 'Latest change {change} · View API credit details',
        announcementChange: 'Balance changed: {change}',
        justNow: 'just now',
        secondsAgo: '{seconds}s ago',
        minutesAgo: '{minutes}m ago',
        hoursAgo: '{hours}h ago',
        daysAgo: '{days}d ago',
        updatedAgo: 'Updated {time}',
        sourceAccount: 'DeepSeek account',
        sourceApiKey: 'DeepSeek API key',
        todayChange: 'Net change today',
        sinceObserved: 'Observed locally since {time}',
        rechargeBalance: 'Top-up balance',
        bonusBalance: 'Bonus balance',
        trendTitle: 'Balance trend',
        trendSamples: 'Last {count} samples',
        recentChanges: 'Recent changes',
        noChanges: 'No balance change observed yet.',
        chartAria: 'API balance trend chart. Started at {first}, now {last}, lowest {min}, highest {max}.',
        platformLinksLabel: 'DeepSeek platform',
        openUsage: 'View usage',
        openTopUp: 'Top up',
        opensInNewTab: ' (opens in a new window)',
        openUsageTitle: 'Open usage details on the DeepSeek platform',
        openTopUpTitle: 'Open the DeepSeek platform top-up page',
        errorBanner: "Couldn't refresh — showing the last result.",
        errorBannerReason: "Couldn't refresh: {reason} Showing the last result.",
        signedOutTitle: "DeepSeek isn't signed in",
        signedOutBody: 'Sign in from Settings → Account, or configure DEEPSEEK_API_KEY, then retry.',
        unavailableTitle: 'No balance source configured',
        unavailableBody: 'Sign in to a DeepSeek account or configure DEEPSEEK_API_KEY, then retry.',
        hostErrorTitle: 'Balance panel is temporarily disconnected',
        loadingTitle: 'Reading your balance',
        loadingBody: 'Asking DeepSeek for the current balance…',
        errorTitle: 'Balance unavailable',
        footnote: 'Refreshes about every {seconds}s while this page is visible; failures back off, and the client stops polling when the page is hidden. Changes are calculated from locally observed balances; tiny changes between refreshes may not be listed separately.',
        'error.balance-failed': 'DeepSeek did not return a balance. Try again in a moment.',
        'error.request-failed': 'The balance request failed. Check your connection and try again.',
        'error.invalid-api-key': 'DeepSeek rejected DEEPSEEK_API_KEY. Check the key in Settings → Models.',
        'error.no-wallets': 'The account returned no usable balance wallets.',
        'error.service-unavailable': 'No DeepSeek account or API key is available in this profile.',
        'error.host-unreachable': "Couldn't reach the plugin's built-in local data route—no separate service is needed. Try again or refresh the page.",
        'error.generic': 'The balance could not be read.',
      },
    }

    const CSS = `
.dsq-root { display: inline-flex; flex: none; max-width: 100%; }
.dsq-sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.dsq-trigger {
  display: inline-flex; align-items: center; gap: 6px; flex: none; min-width: 0; max-width: 360px;
  padding: 1px 8px; border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary); font: inherit;
  font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
  font-variant-numeric: tabular-nums; white-space: nowrap; cursor: pointer;
  transition: background-color .16s ease, color .16s ease;
}
@media (hover: hover) {
  .dsq-trigger:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
}
.dsq-trigger[aria-expanded='true'] { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.dsq-trigger:focus-visible, .dsq-icon-button:focus-visible, .dsq-retry:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsq-trigger-icon { display: block; flex: none; opacity: .8; }
.dsq-label { color: inherit; }
.dsq-amount { color: var(--dsw-alias-label-primary); font-weight: 500; }
.dsq-muted { color: var(--dsw-alias-label-tertiary); }
.dsq-delta { font-size: 11px; font-weight: 500; white-space: nowrap; }
.dsq-up { color: var(--dsw-alias-state-success-primary); }
.dsq-down { color: var(--dsw-alias-label-secondary); }
.dsq-spinner {
  display: inline-block; flex: none; width: 10px; height: 10px; border-radius: 50%;
  border: 1.5px solid color-mix(in srgb, var(--dsw-alias-label-primary) 22%, transparent);
  border-top-color: var(--dsw-alias-label-primary); animation: dsq-spin .9s linear infinite;
}
.dsq-flash { animation: dsq-flash 1.5s ease-out; }
.dsq-panel {
  position: fixed; z-index: 1100; box-sizing: border-box; padding: 14px 16px 12px;
  border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px;
  background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
  box-shadow: 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent);
  font-family: inherit; font-size: 12px; line-height: 18px; text-align: left;
  outline: none; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; scrollbar-width: thin;
  animation: dsq-panel-in .12s ease-out;
}
.dsq-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.dsq-kicker { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; letter-spacing: .04em; }
.dsq-total { color: var(--dsw-alias-label-primary); font-size: 26px; line-height: 33px; font-weight: 600; letter-spacing: -.01em; font-variant-numeric: tabular-nums; margin-top: 2px; overflow-wrap: anywhere; }
.dsq-icon-button {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 28px; height: 28px; padding: 0; border: 0; border-radius: 8px;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
  transition: background-color .16s ease, color .16s ease;
}
@media (hover: hover) {
  .dsq-icon-button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
}
.dsq-icon-button:disabled { opacity: .55; cursor: default; }
.dsq-spin { animation: dsq-spin .9s linear infinite; }
.dsq-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
.dsq-meta-dot { opacity: .55; }
.dsq-banner { margin-top: 10px; padding: 7px 9px; border-radius: 8px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.dsq-platform-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.dsq-platform-link {
  display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px;
  background: transparent; color: var(--dsw-alias-label-primary);
  font-size: 12px; line-height: 18px; text-decoration: none; white-space: nowrap;
  transition: background-color .16s ease, border-color .16s ease;
}
@media (hover: hover) {
  .dsq-platform-link:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l1); }
}
.dsq-platform-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsq-platform-link-icon { font-size: 13px; line-height: 1; opacity: .75; }
.dsq-today { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; padding: 8px 10px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 4%, transparent); }
.dsq-today-copy { display: flex; flex-direction: column; min-width: 0; }
.dsq-today-label { color: var(--dsw-alias-label-primary); font-weight: 500; }
.dsq-today-since { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 15px; }
.dsq-today-value { flex: none; font-size: 13px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dsq-breakdown { display: flex; flex-direction: column; gap: 4px; margin-top: 10px; }
.dsq-breakdown-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; color: var(--dsw-alias-label-secondary); }
.dsq-breakdown-row > span:last-child { color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.dsq-section-title { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 13px 0 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 16px; }
.dsq-section-title > span:first-child { color: var(--dsw-alias-label-primary); font-weight: 600; }
.dsq-chart { display: block; width: 100%; height: auto; margin-top: 4px; }
.dsq-events { list-style: none; margin: 0; padding: 0; }
.dsq-event { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 4px 0; border-bottom: 1px solid color-mix(in srgb, var(--dsw-alias-border-l1) 72%, transparent); }
.dsq-event:last-child { border-bottom: 0; }
.dsq-event-time { color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsq-event-values { display: flex; align-items: baseline; gap: 8px; font-variant-numeric: tabular-nums; }
.dsq-event-after { color: var(--dsw-alias-label-secondary); font-size: 11px; }
.dsq-empty { margin: 2px 0 0; color: var(--dsw-alias-label-secondary); }
.dsq-footnote { margin: 10px 0 0; padding-top: 8px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 16px; }
.dsq-empty-state { padding: 4px 0 2px; }
.dsq-empty-state-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 20px; font-weight: 600; }
.dsq-empty-state-body { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); }
.dsq-retry { margin-top: 10px; padding: 4px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 7px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; }
@media (hover: hover) { .dsq-retry:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); } }
.dsq-retry:disabled { opacity: .55; cursor: default; }
@media (max-width: 560px) {
  .dsq-label { display: none; }
  .dsq-trigger { max-width: 46vw; }
  .dsq-trigger .dsq-delta { display: none; }
}
@keyframes dsq-spin { to { transform: rotate(360deg); } }
@keyframes dsq-flash { 0% { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); } 100% { background: transparent; } }
@keyframes dsq-panel-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }
@media (prefers-reduced-motion: reduce) {
  .dsq-trigger, .dsq-icon-button, .dsq-retry, .dsq-platform-link { transition: none; }
  .dsq-flash, .dsq-panel, .dsq-spinner, .dsq-spin { animation: none; }
}
`

    const CURRENCY_SYMBOLS = { CNY: '¥', USD: '$' }
    const DEFAULT_PLATFORM_LINKS = Object.freeze({
      usageUrl: 'https://platform.deepseek.com/usage',
      topUpUrl: 'https://platform.deepseek.com/top_up',
    })
    const KNOWN_ERRORS = new Set([
      'balance-failed',
      'request-failed',
      'invalid-api-key',
      'no-wallets',
      'service-unavailable',
      'host-unreachable',
    ])

    function currencySymbol(currency) {
      if (CURRENCY_SYMBOLS[currency]) return CURRENCY_SYMBOLS[currency]
      return currency ? `${currency} ` : ''
    }

    function safeLink(value, fallback) {
      if (typeof value !== 'string') return fallback
      try {
        const url = new URL(value)
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : fallback
      } catch {
        return fallback
      }
    }

    function decimalFormatter(locale) {
      try {
        return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      } catch {
        return new Intl.NumberFormat('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      }
    }

    function formatBalance(value, currency, locale) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
      const symbol = currencySymbol(currency)
      const sign = value < 0 ? '−' : ''
      const absolute = Math.abs(value)
      if (absolute > 0 && absolute < 0.01) return `${sign}<${symbol}0.01`
      return `${sign}${symbol}${decimalFormatter(locale).format(absolute)}`
    }

    function formatDelta(value, currency, locale) {
      const symbol = currencySymbol(currency)
      if (typeof value !== 'number' || !Number.isFinite(value) || value === 0) return `${symbol}0.00`
      const sign = value > 0 ? '+' : '−'
      const absolute = Math.abs(value)
      if (absolute < 0.01) return `${sign}<${symbol}0.01`
      return `${sign}${symbol}${decimalFormatter(locale).format(absolute)}`
    }

    function formatClock(timestamp, locale) {
      try {
        return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(timestamp))
      } catch {
        return new Date(timestamp).toLocaleTimeString()
      }
    }

    function formatShortTime(timestamp, locale) {
      try {
        return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(timestamp))
      } catch {
        return new Date(timestamp).toLocaleTimeString()
      }
    }

    function describeAge(timestamp, now, t) {
      const seconds = Math.max(0, Math.floor((now - timestamp) / 1000))
      if (seconds < 3) return t('justNow')
      if (seconds < 60) return t('secondsAgo', { seconds })
      const minutes = Math.floor(seconds / 60)
      if (minutes < 60) return t('minutesAgo', { minutes })
      const hours = Math.floor(minutes / 60)
      if (hours < 24) return t('hoursAgo', { hours })
      return t('daysAgo', { days: Math.floor(hours / 24) })
    }

    function errorText(code, t) {
      return t(KNOWN_ERRORS.has(code) ? `error.${code}` : 'error.generic')
    }

    function placePanel(rect) {
      const margin = 12
      const gap = 8
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const width = Math.min(332, Math.max(220, viewportWidth - margin * 2))
      const left = Math.min(Math.max(margin, rect.left), Math.max(margin, viewportWidth - width - margin))
      const above = rect.top - gap - margin
      const below = viewportHeight - rect.bottom - gap - margin
      const preferAbove = above >= 300 || above >= below
      const space = preferAbove ? above : below
      return {
        left,
        width,
        maxHeight: Math.max(100, Math.floor(space)),
        top: preferAbove ? 'auto' : `${Math.round(rect.bottom + gap)}px`,
        bottom: preferAbove ? `${Math.round(viewportHeight - rect.top + gap)}px` : 'auto',
      }
    }

    function IconCoins() {
      return h('svg', { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', className: 'dsq-trigger-icon', 'aria-hidden': true },
        h('ellipse', { cx: 8, cy: 4.2, rx: 5.1, ry: 2.1, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { d: 'M2.9 4.2v3.2c0 1.16 2.28 2.1 5.1 2.1s5.1-.94 5.1-2.1V4.2', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }),
        h('path', { d: 'M2.9 7.4v3.2c0 1.16 2.28 2.1 5.1 2.1s5.1-.94 5.1-2.1V7.4', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round' }))
    }

    function IconRefresh() {
      return h('svg', { viewBox: '0 0 16 16', width: 15, height: 15, fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M13.1 6.15A5.45 5.45 0 1 0 13.4 9.5', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }),
        h('path', { d: 'M13.1 2.8v3.35H9.75', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }))
    }

    function Sparkline({ samples, currency, locale, t }) {
      if (!Array.isArray(samples) || samples.length === 0) return null
      const width = 300
      const height = 48
      const padX = 2
      const padY = 5
      const pointsData = []
      for (const sample of samples) {
        const at = Number(sample?.at)
        const total = Number(sample?.total)
        if (Number.isFinite(at) && Number.isFinite(total)) pointsData.push({ at, total })
      }
      if (pointsData.length === 0) return null
      const values = pointsData.map(point => point.total)
      const rawMin = Math.min(...values)
      const rawMax = Math.max(...values)
      const midpoint = (rawMin + rawMax) / 2
      const minimumSpan = Math.max(Math.abs(midpoint) * 0.02, 0.02)
      const span = Math.max(rawMax - rawMin, minimumSpan)
      const low = midpoint - span / 2
      const high = midpoint + span / 2
      const firstAt = pointsData[0].at
      const timeSpan = pointsData[pointsData.length - 1].at - firstAt
      const x = index => {
        if (pointsData.length === 1) return width / 2
        if (timeSpan > 0) return padX + ((pointsData[index].at - firstAt) / timeSpan) * (width - padX * 2)
        return padX + index * (width - padX * 2) / (pointsData.length - 1)
      }
      const y = value => padY + (1 - (value - low) / (high - low)) * (height - padY * 2)
      const coordinates = values.map((value, index) => `${x(index).toFixed(2)} ${y(value).toFixed(2)}`)
      const area = values.length > 1
        ? `M ${x(0).toFixed(2)} ${height} L ${coordinates.join(' L ')} L ${x(values.length - 1).toFixed(2)} ${height} Z`
        : null
      return h('svg', {
        className: 'dsq-chart',
        viewBox: `0 0 ${width} ${height}`,
        role: 'img',
        'aria-label': t('chartAria', {
          first: formatBalance(values[0], currency, locale),
          last: formatBalance(values[values.length - 1], currency, locale),
          min: formatBalance(rawMin, currency, locale),
          max: formatBalance(rawMax, currency, locale),
        }),
       },
      area === null ? null : h('path', { d: area, fill: 'var(--dsw-alias-brand-primary)', fillOpacity: 0.10 }),
      values.length > 1
        ? h('polyline', {
            points: values.map((value, index) => `${x(index).toFixed(2)},${y(value).toFixed(2)}`).join(' '),
            fill: 'none',
            stroke: 'var(--dsw-alias-brand-primary)',
            strokeWidth: 1.7,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          })
        : null,
      h('circle', {
        cx: x(values.length - 1).toFixed(2),
        cy: y(values[values.length - 1]).toFixed(2),
        r: 2.3,
        fill: 'var(--dsw-alias-brand-primary)',
      }))
    }

    // Calling the slot-provided portal hook happens only in this child, so the
    // parent component never makes a hook call conditional on a prop.
    function DocumentPanel({ useDocumentPortal, children }) {
      const Portal = useDocumentPortal()
      return h(Portal, null, children)
    }

    function apply(ctx) {
      const locale = ctx.locale
      ctx.effect(() => {
        const english = locale.register(NS, 'en', STRINGS.en)
        const chinese = locale.register(NS, 'zh', STRINGS.zh)
        return () => {
          chinese()
          english()
        }
      }, 'api-quota: locale dictionaries')

      const t = locale.bind(NS)

      function QuotaDock(props) {
        const [, setLocaleRevision] = React.useState(0)
        React.useEffect(() => locale.subscribe(() => setLocaleRevision(value => value + 1)), [locale])

        const activeLocale = locale.getSnapshot().active
        const [data, setData] = React.useState(null)
        const [hostError, setHostError] = React.useState(false)
        const [open, setOpen] = React.useState(false)
        const [refreshing, setRefreshing] = React.useState(false)
        const [flash, setFlash] = React.useState(false)
        const [now, setNow] = React.useState(() => Date.now())
        const [panelPosition, setPanelPosition] = React.useState(null)
        const [panelUid] = React.useState(() => Math.random().toString(36).slice(2, 10))

        const rootRef = React.useRef(null)
        const triggerRef = React.useRef(null)
        const panelRef = React.useRef(null)
        const panelPositionRef = React.useRef(null)
        const refreshingRef = React.useRef(false)
        const latestEventRef = React.useRef(null)
        const eventBaselineReadyRef = React.useRef(false)
        const panelId = `dsq-panel-${panelUid}`

        // Poll the local Host route. A GET is cheap; the Host owns the upstream
        // refresh cadence and bases it on the most recent client access.
        React.useEffect(() => {
          let stopped = false
          let running = false
          let timer = null
          const clearTimer = () => {
            if (timer !== null) {
              clearTimeout(timer)
              timer = null
            }
          }
          const schedule = delay => {
            clearTimer()
            timer = setTimeout(() => {
              timer = null
              void tick()
            }, delay)
          }
          const tick = async () => {
            if (stopped || running) return
            // No polling and therefore no upstream balance queries while the
            // page is hidden. Returning to the page reads immediately.
            if (document.visibilityState === 'hidden') {
              clearTimer()
              return
            }
            running = true
            let next = null
            try {
              const response = await fetch(ENDPOINT, {
                method: 'GET',
                headers: { accept: 'application/json' },
                cache: 'no-store',
                credentials: 'same-origin',
              })
              if (!response.ok) throw new Error(`HTTP ${response.status}`)
              const payload = await response.json()
              if (!payload || payload.version !== 1) throw new Error('invalid payload')
              next = payload
              if (!stopped) {
                setData(payload)
                setHostError(false)
                setNow(Date.now())
              }
            } catch {
              if (!stopped) {
                setHostError(true)
                setNow(Date.now())
              }
            }
            running = false
            if (stopped) return
            if (document.visibilityState === 'hidden') return
            schedule(next?.loading === true ? POLL_LOADING_MS : POLL_IDLE_MS)
          }
          const onVisibility = () => {
            if (stopped) return
            if (document.visibilityState === 'hidden') {
              clearTimer()
              return
            }
            clearTimer()
            void tick()
          }
          document.addEventListener('visibilitychange', onVisibility)
          void tick()
          return () => {
            stopped = true
            clearTimer()
            document.removeEventListener('visibilitychange', onVisibility)
          }
        }, [])

        const refreshNow = React.useCallback(async () => {
          if (refreshingRef.current) return
          refreshingRef.current = true
          setRefreshing(true)
          try {
            const response = await fetch(ENDPOINT, {
              method: 'POST',
              headers: { accept: 'application/json' },
              cache: 'no-store',
              credentials: 'same-origin',
            })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const payload = await response.json()
            if (!payload || payload.version !== 1) throw new Error('invalid payload')
            setData(payload)
            setHostError(false)
            setNow(Date.now())
          } catch {
            setHostError(true)
            setNow(Date.now())
          } finally {
            refreshingRef.current = false
            setRefreshing(false)
          }
        }, [])

        const latestEventAt = data?.events?.[0]?.at ?? null
        React.useEffect(() => {
          if (data === null || data.phase !== 'ready') return
          if (!eventBaselineReadyRef.current) {
            eventBaselineReadyRef.current = true
            latestEventRef.current = latestEventAt
            return
          }
          if (typeof latestEventAt === 'number'
            && (latestEventRef.current === null || latestEventAt > latestEventRef.current)) {
            setFlash(true)
          }
          latestEventRef.current = latestEventAt
        }, [data, latestEventAt])

        React.useEffect(() => {
          if (!flash) return undefined
          const timer = setTimeout(() => setFlash(false), 1600)
          return () => clearTimeout(timer)
        }, [flash])

        React.useEffect(() => {
          if (!open) return undefined
          let frame = 0
          const place = () => {
            if (!triggerRef.current) return
            const next = placePanel(triggerRef.current.getBoundingClientRect())
            const previous = panelPositionRef.current
            if (previous
              && previous.left === next.left
              && previous.width === next.width
              && previous.maxHeight === next.maxHeight
              && previous.top === next.top
              && previous.bottom === next.bottom) return
            panelPositionRef.current = next
            setPanelPosition(next)
          }
          const onPointerDown = event => {
            const target = event.target
            if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return
            setOpen(false)
          }
          const onKeyDown = event => {
            if (event.key === 'Escape') {
              setOpen(false)
              triggerRef.current?.focus()
            }
          }
          place()
          // While the dialog is open, follow the trigger frame by frame. The
          // composer can grow, reflow with the transcript, or move on scroll
          // without a window resize event, and a fixed panel must follow it.
          const follow = () => {
            place()
            frame = requestAnimationFrame(follow)
          }
          frame = requestAnimationFrame(follow)
          window.addEventListener('resize', place)
          window.visualViewport?.addEventListener('resize', place)
          document.addEventListener('pointerdown', onPointerDown, true)
          document.addEventListener('keydown', onKeyDown)
          return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener('resize', place)
            window.visualViewport?.removeEventListener('resize', place)
            document.removeEventListener('pointerdown', onPointerDown, true)
            document.removeEventListener('keydown', onKeyDown)
            panelRef.current = null
          }
        }, [open])

        const localeForFormat = activeLocale || 'en'
        const loading = refreshing || data?.loading === true
        const basePhase = data?.phase ?? 'loading'
        const total = data?.total
        const hostHasDisplayableData = data?.phase === 'ready' && typeof total === 'number' && Number.isFinite(total)
        const effectivePhase = hostError && !hostHasDisplayableData ? 'host-error' : basePhase
        const hasValue = hostHasDisplayableData
        const currency = data?.currency || 'CNY'
        const totalText = hasValue ? formatBalance(total, currency, localeForFormat) : '—'
        const latestEvent = Array.isArray(data?.events) && data.events.length > 0 ? data.events[0] : null
        const isStale = hostError || data?.stale === true
        const errorCode = hostError ? 'host-unreachable' : data?.error?.code ?? null
        const sourceText = data?.source === 'account'
          ? t('sourceAccount')
          : data?.source === 'api-key'
            ? t('sourceApiKey')
            : ''
        const updatedText = typeof data?.updatedAt === 'number'
          ? t('updatedAgo', { time: describeAge(data.updatedAt, now, t) })
          : ''
        const today = hasValue && data?.today ? data.today : null
        const todayText = today ? formatDelta(today.delta, currency, localeForFormat) : '—'
        const sampleCount = Array.isArray(data?.samples) ? data.samples.length : 0
        const seconds = Math.max(1, Math.round((data?.intervalMs ?? 15000) / 1000))
        const platformLinks = data?.links ?? DEFAULT_PLATFORM_LINKS
        const usageUrl = safeLink(platformLinks.usageUrl, DEFAULT_PLATFORM_LINKS.usageUrl)
        const topUpUrl = safeLink(platformLinks.topUpUrl, DEFAULT_PLATFORM_LINKS.topUpUrl)

        let summaryText = null
        if (hasValue) summaryText = totalText
        else if (effectivePhase === 'loading') summaryText = t('loadingShort')
        else if (effectivePhase === 'signed-out') summaryText = t('signedOutShort')
        else summaryText = t('unavailableShort')

        const latestDeltaText = latestEvent ? formatDelta(latestEvent.delta, currency, localeForFormat) : ''
        const hasRecentChange = hasValue && latestEvent !== null && latestEvent.delta !== 0
        const triggerAria = hasValue
          ? hasRecentChange
            ? t('triggerAriaBalanceChange', { balance: totalText, change: latestDeltaText })
            : t('triggerAriaBalance', { balance: totalText })
          : t('triggerAriaStatus', { status: summaryText })
        const triggerTitle = hasRecentChange
          ? t('triggerTitleChange', { change: latestDeltaText })
          : t('triggerTitle')
        const announcement = flash && hasRecentChange
          ? t('announcementChange', { change: latestDeltaText })
          : isStale && errorCode
            ? errorText(errorCode, t)
            : ''
        const deltaClass = latestEvent
          ? latestEvent.delta > 0
            ? 'dsq-delta dsq-up'
            : latestEvent.delta < 0
              ? 'dsq-delta dsq-down'
              : 'dsq-delta'
          : 'dsq-delta'
        const portalFactory = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal : null

        const onToggle = () => {
          if (!open && triggerRef.current) {
            const next = placePanel(triggerRef.current.getBoundingClientRect())
            panelPositionRef.current = next
            setPanelPosition(next)
          }
          setOpen(value => !value)
        }

        const trigger = h('button', {
          ref: triggerRef,
          type: 'button',
          className: `dsq-trigger${flash ? ' dsq-flash' : ''}`,
          title: triggerTitle,
          'aria-label': triggerAria,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-controls': open ? panelId : undefined,
          onClick: onToggle,
        },
        h(IconCoins),
        h('span', { className: 'dsq-label' }, t('balance')),
        h('span', { className: hasValue ? 'dsq-amount' : 'dsq-muted' }, summaryText),
        latestEvent && hasValue
          ? h('span', { className: deltaClass, 'aria-hidden': true },
              `${latestEvent.delta > 0 ? '↑ ' : latestEvent.delta < 0 ? '↓ ' : ''}${latestEvent.delta === 0 ? '' : formatBalance(Math.abs(latestEvent.delta), currency, localeForFormat)}`)
          : null,
        loading && hasValue ? h('span', { className: 'dsq-spinner', 'aria-hidden': true }) : null)

        let body = null
        if (!hasValue) {
          const title = effectivePhase === 'loading'
            ? t('loadingTitle')
            : effectivePhase === 'signed-out'
              ? t('signedOutTitle')
              : effectivePhase === 'unavailable'
                ? t('unavailableTitle')
                : effectivePhase === 'host-error'
                  ? t('hostErrorTitle')
                  : t('errorTitle')
          const message = effectivePhase === 'loading'
            ? t('loadingBody')
            : effectivePhase === 'signed-out'
            ? t('signedOutBody')
            : effectivePhase === 'unavailable'
              ? t('unavailableBody')
              : errorText(errorCode ?? 'generic', t)
          body = h('div', { className: 'dsq-empty-state' },
            h('p', { className: 'dsq-empty-state-title' }, title),
            h('p', { className: 'dsq-empty-state-body' }, message),
            h('button', {
              type: 'button',
              className: 'dsq-retry',
              disabled: loading,
              onClick: refreshNow,
            }, loading ? t('refreshing') : t('retry')))
        } else {
          body = h(React.Fragment, null,
            isStale
              ? h('div', { className: 'dsq-banner' },
                  errorCode ? t('errorBannerReason', { reason: errorText(errorCode, t) }) : t('errorBanner'))
              : null,
            h('div', { className: 'dsq-today' },
              h('div', { className: 'dsq-today-copy' },
                h('span', { className: 'dsq-today-label' }, t('todayChange')),
                today
                  ? h('span', { className: 'dsq-today-since' }, t('sinceObserved', { time: formatShortTime(today.since, localeForFormat) }))
                  : null),
              h('span', {
                className: `dsq-today-value${today && today.delta > 0 ? ' dsq-up' : today && today.delta < 0 ? ' dsq-down' : ''}`,
              }, todayText)),
            h('div', { className: 'dsq-breakdown' },
              h('div', { className: 'dsq-breakdown-row' },
                h('span', null, t('rechargeBalance')),
                h('span', null, formatBalance(data.normal, currency, localeForFormat))),
              h('div', { className: 'dsq-breakdown-row' },
                h('span', null, t('bonusBalance')),
                h('span', null, formatBalance(data.bonus, currency, localeForFormat)))),
            sampleCount > 0
              ? h(React.Fragment, null,
                  h('div', { className: 'dsq-section-title' },
                    h('span', null, t('trendTitle')),
                    h('span', null, t('trendSamples', { count: sampleCount }))),
                  h(Sparkline, { samples: data.samples, currency, locale: localeForFormat, t }))
              : null,
            h('div', { className: 'dsq-section-title' },
              h('span', null, t('recentChanges'))),
            latestEvent === null
              ? h('p', { className: 'dsq-empty' }, t('noChanges'))
              : h('ul', { className: 'dsq-events' },
                  data.events.map(event => h('li', { key: event.at, className: 'dsq-event' },
                    h('span', { className: 'dsq-event-time' }, formatClock(event.at, localeForFormat)),
                    h('span', { className: 'dsq-event-values' },
                      h('span', {
                        className: `dsq-delta${event.delta > 0 ? ' dsq-up' : event.delta < 0 ? ' dsq-down' : ''}`,
                      }, formatDelta(event.delta, currency, localeForFormat)),
                      h('span', { className: 'dsq-event-after' }, formatBalance(event.after, currency, localeForFormat)))))))
        }

        const header = h('div', { className: 'dsq-head' },
          h('div', null,
            h('div', { className: 'dsq-kicker' }, t('panelKicker')),
            h('div', { className: 'dsq-total' }, totalText),
            hasValue
              ? h('div', { className: 'dsq-meta' },
                  sourceText ? h('span', null, sourceText) : null,
                  sourceText && updatedText ? h('span', { className: 'dsq-meta-dot', 'aria-hidden': true }, '·') : null,
                  updatedText ? h('span', null, updatedText) : null,
                  loading ? h('span', { className: 'dsq-meta-dot', 'aria-hidden': true }, '·') : null,
                  loading ? h('span', null, t('refreshing')) : null)
              : null),
          h('button', {
            type: 'button',
            className: 'dsq-icon-button',
            title: loading ? t('refreshing') : t('refresh'),
            'aria-label': loading ? t('refreshing') : t('refresh'),
            disabled: loading,
            onClick: refreshNow,
          }, h('span', { className: loading ? 'dsq-spin' : undefined, 'aria-hidden': true }, h(IconRefresh))))

        const platformLinkRow = h('div', {
          className: 'dsq-platform-links',
          role: 'group',
          'aria-label': t('platformLinksLabel'),
        },
        h('a', {
          className: 'dsq-platform-link',
          href: usageUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: t('openUsageTitle'),
        }, t('openUsage'), h('span', { className: 'dsq-platform-link-icon', 'aria-hidden': true }, '↗'),
        h('span', { className: 'dsq-sr-only' }, t('opensInNewTab'))),
        h('a', {
          className: 'dsq-platform-link',
          href: topUpUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          title: t('openTopUpTitle'),
        }, t('openTopUp'), h('span', { className: 'dsq-platform-link-icon', 'aria-hidden': true }, '↗'),
        h('span', { className: 'dsq-sr-only' }, t('opensInNewTab'))))

        const panel = open
          ? h('div', {
              ref: panelRef,
              id: panelId,
              className: 'dsq-panel',
              role: 'dialog',
              'aria-modal': 'false',
              'aria-label': t('panelTitle'),
              tabIndex: -1,
              style: {
                left: `${panelPosition?.left ?? 12}px`,
                width: `${panelPosition?.width ?? Math.min(332, Math.max(220, window.innerWidth - 24))}px`,
                maxHeight: `${panelPosition?.maxHeight ?? 420}px`,
                top: panelPosition?.top ?? 'auto',
                bottom: panelPosition?.bottom ?? '12px',
              },
            }, header, platformLinkRow, body,
            h('p', { className: 'dsq-footnote' }, t('footnote', { seconds })))
          : null

        React.useEffect(() => {
          if (!open || panelRef.current === null) return undefined
          const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }))
          return () => cancelAnimationFrame(frame)
        }, [open])

        return h(React.Fragment, null,
          h('style', null, CSS),
          h('span', { ref: rootRef, className: 'dsq-root' },
            trigger,
            h('span', { className: 'dsq-sr-only', role: 'status', 'aria-live': 'polite', 'aria-atomic': true }, announcement)),
          panel === null ? null : portalFactory ? h(DocumentPanel, { useDocumentPortal: portalFactory }, panel) : panel)
      }

      ctx.effect(() => ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
        name: 'conversation.composer.dock',
        id: 'api-quota',
        order: 2,
        label: () => t('title'),
      }, QuotaDock)), 'api-quota: composer dock')
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
