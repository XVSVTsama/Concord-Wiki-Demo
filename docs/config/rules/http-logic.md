# HTTP 与逻辑规则

### URL-REGEX {#url-regex}

用正则表达式检查 HTTP 请求的完整 URL，只要在任意位置匹配成功就算命中；默认区分大小写，解析时只对 `\cX` 形式的控制字符转义做规范化。

条件里出现逗号时，需要用双引号把整个条件括起来，例如 `URL-REGEX,"^https://a\.com/(x|y),?z",REJECT`。

匹配依据来自 MITM 引擎读取到的请求。请求还没被读到时，这条规则处于未定状态：它不命中，但匹配流程会继续往后走；即使把它包在 `NOT` 里，未定也不会被当作命中。

### USER-AGENT {#user-agent}

对 HTTP 请求的 `User-Agent` 请求头使用通配符匹配，支持 `*` 和 `?`，区分大小写。

如果条件包含逗号，同样要用双引号把整个条件括起。

请求还未被 MITM 引擎读到时，它与 `URL-REGEX` 一样处于未定状态。通过 HTTP 代理的 `CONNECT` 方法建立的连接，在真正的请求被读到之前，会先用 `CONNECT` 请求自身的 `User-Agent` 来判断。

### SCRIPT {#script}

`SCRIPT,脚本名,目标` 会把是否命中的判断交给同名的 `rule` 脚本。

脚本可以声明在 `mitm.script` 中，也可以在模块的 `[Script]` 段里按 `<name> = type=rule,script-path=…` 的格式声明。运行时脚本读取 `$request`，并通过 `$done({matched})` 返回结果。

在同一条连接里，同一个脚本最多执行一次；当 MITM 引擎逐个路由请求时，则是每个请求最多执行一次。写在逻辑规则内部时应使用 `SCRIPT,脚本名`，不写目标。

只有启用 `mitm` 时脚本才会运行；如果找不到对应声明，规则永远不命中。脚本不存在、抛出异常、执行超时或者返回的不是布尔值，同样视为不命中。

加上 `requires-resolve` 后，会先解析主机名，并把发现的全部地址通过 `dnsResult` 传给脚本，例如 `SCRIPT,ad-check,REJECT,requires-resolve`。

### 逻辑规则

`LOGIC_TYPE,((payload1),(payload2)),Proxy`

其中 *payload1*、*payload2* 是完整的规则条件，包含规则类型与参数，例如 `DOMAIN,google.com`。逻辑规则可以彼此嵌套；`NOT` 只接受一条子规则，`MATCH` 与 `SUB-RULE` 则不能写进逻辑规则内部。

### SUB-RULE

转入对应的[子规则](../sub-rule.md)继续匹配；括号里只能写一个条件。

### MATCH

无条件命中所有请求。
