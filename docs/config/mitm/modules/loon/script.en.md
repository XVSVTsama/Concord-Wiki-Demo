# Scripts (new syntax) {#script-new}

```text
request if <condition> then script("<path>"[, <argument>]) [with <options…>]
response if <condition> then script("<path>"[, <argument>]) [with <options…>]
cron "<expression>" then script("<path>"[, <argument>]) [with <options…>]
generic then script("<path>"[, <argument>]) [with <options…>]
network-changed then script("<path>"[, <argument>]) [with <options…>]
```

The new Script syntax unifies the configuration formats of Request, Response, Cron, Network Changed and Generic; it is parsed only on the module-file reading path, while top-level configuration `mitm.script` still parses lines with the configuration script-line syntax. A plugin script may also reference the current plugin's `[Argument]`. The JavaScript API inside scripts does not change with the configuration syntax.

The first argument of `script(...)` is a non-empty fixed script path, either an attachment key in the module's `attachments` or a remote URL; variables and templates cannot be used. The second argument may be omitted or be a string, a backtick raw string or a plugin argument object; it is passed to the script as `$argument`, a string, or an object respectively. Each rule can hold only one `script(...)` and does not support Rewrite's `|` Action pipeline. Conditions are written as in [Rewrite (new syntax)](rewrite-new.md), but Script URL regexes do not support `as` named captures.

### request {#request}

```text
request if ${url} ~= /^https:\/\/api\.example\.com\// then script("clean.js")
request if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

The condition objects are the URL, the request method, request headers, and arguments.

### response {#response}

```text
response if ${url} ~= /^https:\/\/api\.example\.com\// && ${response.status} == 200 then script("clean.js")
response if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

The condition objects also include the response status and response headers besides the URL, the request method, request headers, and arguments; the condition contains a URL test.

### cron {#cron}

```text
cron "0 9 * * *" then script("daily.js")
cron ${schedule} then script("daily.js")
```

Runs the script on schedule by a five- or six-field cron expression: the five fields are minute, hour, day, month and weekday, and with six fields the first is seconds. A plugin may provide a dynamic expression with a string-typed argument; due tasks follow the existing scheduling rules.

### generic {#generic}

```text
generic then script("tool.js")
```

Run manually from the interface, not automatically by condition or time.

### network-changed {#network-changed}

```text
network-changed then script("on-network.js")
```

`network-changed` runs when the network-change condition holds; one network-change event runs all enabled scripts of this kind.

### script {#script}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
```

### "daily.js" {#script-path}

```text
cron "0 9 * * *" then script("daily.js")
```

The script path must be a non-empty fixed string and its content is used literally; variables or templates cannot be written.

### {${host}, ${enabled}} {#script-argument}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
generic then script("tool.js", "arg")
cron "0 9 * * *" then script("daily.js")
```

Declared arguments correspond by name and keep their type, and a valueless argument is `null`; when the argument is omitted, `$argument` does not appear. String arguments and plugin object arguments are mutually exclusive.

### enable {#enable}

```text
cron "0 9 * * *" then script("daily.js") with enable=${enabled}, tag="Daily"
cron "0 9 * * *" then script("daily.js") with tag="Daily", enable=${enabled}
```

`enable` takes `true`/`false` or a switch argument `${name}`, defaults to `true`, and when false the line is not enabled and the script does not enter the script list; a valueless switch argument counts as `true`, and its order relative to the other options is unrestricted.

### debug {#debug}

```text
generic then script("tool.js") with debug=true
```

`debug` takes `true`/`false` or a switch argument `${name}`, defaults to `false`, and a valueless switch argument counts as `false`; this value has no effect in Concord.

### tag {#tag}

```text
cron "0 9 * * *" then script("daily.js") with tag="Daily"
```

`tag` is the script name, its content is used literally, and omitted the name is the filename part of the script path.

### img_url {#img-url}

```text
generic then script("tool.js") with img_url="icon.png"
```

The content of `img_url` is read literally, and omitted there is none; this value has no effect in Concord.

### timeout {#timeout}

```text
request if ${url} ~= /api/ then script("clean.js") with timeout=10
cron "0 9 * * *" then script("daily.js") with timeout=300
```

`timeout` is the timeout in seconds, a positive number, or a number argument or numeric-string argument `${name}`; the default follows the trigger, 20 seconds for HTTP scripts (`request`, `response`) and 300 seconds for task scripts (`cron`, `generic`, `network-changed`), and a valueless argument keeps the default.

### requires_body {#requires-body}

```text
response if ${url} ~= /api/ then script("clean.js") with requires_body=true
```

`requires_body` takes `true`/`false`, defaults to `false`, and is for HTTP scripts; `true` means the script needs the body, and the body is handed to the script together with the request or response.

### binary_body_mode {#binary-body-mode}

```text
response if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

`binary_body_mode` takes `true`/`false`, defaults to `false`, and is for HTTP scripts only; it only decides the binary representation of the body and does not automatically enable `requires_body`. Cron, Network Changed and Generic have no HTTP body and cannot set these two options.

### Legacy script lines

Legacy script lines are as in the Loon legacy lines of [Scripts](../../script.md).

### argument=[{host},{enabled}] {#legacy-argument-array}

```text
argument=[{host},{enabled}]
```

### argument={host,enabled} {#legacy-argument-object}

```text
argument={host,enabled}
```

Arguments correspond by name and keep their type, and a valueless argument is `null`.

## Matching and execution {#matching}

Request and Response scripts each select at most one rule, using the first rule in configuration order whose condition fully matches; Cron, Network Changed, and Generic do not use the HTTP scripts' first-match rule. A Response Script must include a URL regular-expression test as a necessary condition and cannot use `as` named captures.

HTTP conditions support `==` (type-consistent exact comparison), `~=` (regular-expression search), `&&`, `||`, and parentheses, with precedence comparison > `&&` > `||`. Available variables include `${url}`, `${request.method}`, `${request.header['name']}`, `${response.status}`, `${response.header['name']}`, and plugin arguments; request stage cannot read response variables, header lookup is case-insensitive, a missing header is `null`, and an existing empty header is `""`.

Conditions cannot read the Request or Response Body; use `requires_body` when the body is needed, then process `$request.body` or `$response.body` in JavaScript.

## Legacy syntax {#legacy}

Legacy Script lines remain supported; new or saved configurations use the new format. A common conversion is:

```text
# Legacy
http-request ^https?:\/\/api\.example\.com script-path=request.js,requires-body=true,timeout=20,tag=Request
# New
request if ${url} ~= /^https?:\/\/api\.example\.com/i then script("request.js") with tag="Request", timeout=20, requires_body=true
```
