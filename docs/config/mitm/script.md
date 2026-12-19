---
description: "Concord MITM 脚本：脚本行参数、http-request/http-response/rule/dns/cron/event 类型与旧式行。"
---

# 脚本 {#script}

```{.yaml linenums="1"}
mitm:
  enable: true
  hostname:
    - "api.example.com"
  script:
    - 'clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js'
```

```javascript
if (!$response.body) {
  $done({});
} else {
  const data = JSON.parse($response.body);
  delete data.ads;
  $done({ body: JSON.stringify(data) });
}
```

脚本处理请求和响应。`clean.js` 位于资源目录（主目录下 `mitm/resources/`）。HTTPS 主机名位于 [`hostname`](hostname.md#hostname) 列表中、设备信任 CA 时，脚本读取解密后的内容。

## requires-body=true {#intro-requires-body-true}

脚本在完整响应体到达后运行。

## requires-body=false {#intro-requires-body-false}

脚本在响应头到达时运行。`$response.body` 不出现。

## $done {#intro-done}

```javascript
$done({})
```

`$done(...)` 给出运行结果。`$done({})` 表示不改动，响应交给客户端。

## `clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js` {#script-line-form}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
```

### 名称省略 {#script-line-name-omitted}

名称可以省略。此时以脚本文件名作名称。

### 参数名大小写 {#script-line-parameter-case}

参数名不区分大小写。

### 引号 {#script-line-quotes}

含空格的值以引号括起。

### 逗号分隔 {#script-line-commas}

```text
clean = type=http-response,pattern=^https://api\.example\.com/.{1,2},script-path=clean.js
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument="region=CN,level=2"
```

### 同名参数 {#script-line-duplicate-parameters}

同名参数写多次时，以最后一个为准。

- [type](script-type.md)
- [script-path / timeout / argument / argument-json](script-argument.md)
- [pattern / request-head / response-head](script-pattern.md)
- [requires-body / binary-body-mode / full-header-mode / max-size](script-body.md)
- [cronexp / event-name / tag](script-cron-event.md)
- [`http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true`](script-legacy.md)
