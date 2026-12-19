---
description: "Concord MITM scripts: script line parameters, the http-request/http-response/rule/dns/cron/event types, and legacy lines."
---

# Scripts {#script}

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

Scripts handle requests and responses. `clean.js` sits in the resource directory (`mitm/resources/` under the home directory). With the HTTPS host name in the [`hostname`](hostname.md#hostname) list and the device trusting the CA, a script reads the decrypted content.

## requires-body=true {#intro-requires-body-true}

The script runs after the complete response body has arrived.

## requires-body=false {#intro-requires-body-false}

The script runs when the response headers arrive. `$response.body` does not appear.

## $done {#intro-done}

```javascript
$done({})
```

`$done(...)` gives the result of the run. `$done({})` means no change, and the response reaches the client.

## `clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js` {#script-line-form}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
daily = type=cron,cronexp="0 9 * * *",script-path=daily.js
```

### Name omitted {#script-line-name-omitted}

The name may be omitted. The script file name is then used as the name.

### Parameter name case {#script-line-parameter-case}

Parameter names are case-insensitive.

### Quotes {#script-line-quotes}

Values containing spaces are quoted.

### Comma separation {#script-line-commas}

```text
clean = type=http-response,pattern=^https://api\.example\.com/.{1,2},script-path=clean.js
clean = type=http-response,pattern=^https://api\.example\.com/,script-path=clean.js,argument="region=CN,level=2"
```

### Same parameter several times {#script-line-duplicate-parameters}

When the same parameter is written several times, the last one wins.

- [type](script-type.md)
- [script-path / timeout / argument / argument-json](script-argument.md)
- [pattern / request-head / response-head](script-pattern.md)
- [requires-body / binary-body-mode / full-header-mode / max-size](script-body.md)
- [cronexp / event-name / tag](script-cron-event.md)
- [`http-request ^https://api\.example\.com/ script-path=clean.js,tag=clean,requires-body=true`](script-legacy.md)
