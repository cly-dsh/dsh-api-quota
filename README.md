# API 额度监控

一种轻量的 DeepSeek Harness（DSH）插件：在对话输入框下方显示 DeepSeek API 余额；点开后可以查看本机观测到的额度变化、走势和最近记录。

## English overview

**dsh-api-quota** is a small DeepSeek Harness plugin that shows your DeepSeek API credit in the composer dock. Open the popover to see the available balance, paid and granted balances, today's locally observed net change, a sparkline, and recent balance changes. It also provides links to DeepSeek's official usage and top-up pages.

The plugin uses DSH's signed-in DeepSeek account service when available, or a configured `DEEPSEEK_API_KEY` with the official `/user/balance` endpoint. The history is based only on observations made on this machine, not on official billing records. No API key or account token is sent to this plugin's own ledger or returned by its local data route.

This is a community project, not an official DeepSeek product.

## 安装

在已安装 DeepSeek Harness 的终端中运行：

```sh
dsh plugin --profile web add github:cly-dsh/dsh-api-quota
```

如果你的 DSH 使用其它 profile，把 `web` 换成对应名称即可。安装后在 **插件** 页面启用「API 额度监控」，对话输入框下方会出现余额入口。

## Install (English)

Install directly from the public GitHub repository:

```sh
dsh plugin --profile web add github:cly-dsh/dsh-api-quota
```

Use your own DSH profile name instead of `web` if different, then enable **API 额度监控** on the Plugins page. The balance button appears in the composer dock.

## 功能

在 DSH 对话输入框下方显示 DeepSeek 余额；点击后可以查看：

- 当前可用余额（充值余额 + 赠送余额）
- 今日净变化，以及最近几次观测到的额度增减
- 充值余额与赠送余额明细
- 最近余额走势（本机采样，最多保留 240 个点）
- 一键打开 DeepSeek 开放平台的「用量明细」和「充值」页面

## 数据来源

1. 优先使用当前配置中已登录的 **DeepSeek 账户**，通过 DSH 自带的账户服务读取官方钱包余额，不读取或暴露账户令牌。
2. 如果没有登录 DeepSeek 账户，但凭据中配置了 `DEEPSEEK_API_KEY`，则请求 DeepSeek 官方 `/user/balance` 接口。
3. 两者都没有时，面板会提示你去「设置 → 账户」登录或配置密钥。

## 是否需要单独启动服务

不需要。Host 半是 DSH 插件的一部分，会随 DSH 一起启动，并在 DSH 自带的 Web 服务就绪后注册本地数据通道。面板显示「额度面板暂时未连接」时，请先稍等几秒后点重试，或刷新页面；仍不行就到 **插件** 页面重新启用「API 额度监控」。不需要运行额外的命令行服务或单独开端口。

## 跳转到开放平台

点开额度弹层后，顶部有两个跳转入口：

- **查看用量明细**：打开 DeepSeek 开放平台的用量信息页面（`/usage`）。
- **去充值**：打开开放平台的充值页面（`/top_up`）。

两个入口都在新窗口或系统浏览器中打开，不会离开当前对话。已登录 DeepSeek 账户时，链接优先取自 DSH 账户服务返回的当前平台地址；取不到时使用官方 `https://platform.deepseek.com` 地址。链接会经过 HTTP(S) 协议校验，不会把 `javascript:` 等地址交给浏览器。

## 刷新与记录

- DSH 页面可见时，正常情况下每 **15 秒**查询一次余额，并提供手动刷新按钮。页面隐藏后客户端停止轮询（宿主可能完成一次已在途的查询）；查询失败会自动退避（最长 120 秒），手动刷新可立即重试。
- 在一次模型回复结束后，会额外触发一次查询，让用量变化更快出现。
- DeepSeek 的余额接口只返回当前钱包余额，没有逐笔流水。因此“今日净变化”和“最近变化”都是插件根据本机观测到的余额计算出来的，不是官方账单；刷新间隙内的细小变化可能合并为一条。
- 面板会明确区分“正在读取”“实时结果”“刷新失败（显示上次结果）”“未登录”和“没有可用来源”。刚启动时的旧缓存不会冒充实时余额；只有当前刷新失败后，才会把上次成功的结果标为过期状态显示。
- 采样记录保存在 `DSH_HOME/storages/dsh-api-quota/ledger.json`，插件不会把 API Key、账户令牌或页面内容写入该文件。
- 该文件只包含余额数值与时间，不包含账号身份信息。需要清空历史时，停用插件后删除这个插件自己的数据目录即可。

## 停用

在 **插件** 页面关闭或移除「API 额度监控」。停用后，输入框下方的额度入口、后台刷新与本地数据路由都会停止工作。
