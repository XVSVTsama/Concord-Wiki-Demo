# Scripts (new syntax) {#script-new}

```text
request if <condition> then script("<path>"[, <argument>]) [with <options…>]
response if <condition> then script("<path>"[, <argument>]) [with <options…>]
cron "<expression>" then script("<path>"[, <argument>]) [with <options…>]
generic then script("<path>"[, <argument>]) [with <options…>]
network-changed then script("<path>"[, <argument>]) [with <options…>]
```

Conditions are written as in [Rewrite, new syntax](rewrite-new.md).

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

Runs the script on schedule by the cron expression.

### generic {#generic}

```text
generic then script("tool.js")
```

Run manually from the interface, not automatically by condition or time.

### network-changed {#network-changed}

```text
network-changed then script("on-network.js")
```

`network-changed` runs the script when the network changes.

### script {#script}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
```

### "daily.js" {#script-path}

```text
cron "0 9 * * *" then script("daily.js")
```

The script path content is used literally.

### {${host}, ${enabled}} {#script-argument}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
generic then script("tool.js", "arg")
cron "0 9 * * *" then script("daily.js")
```

Declared arguments correspond by name and keep their type, and a valueless argument is `null`; with the argument omitted the script has no argument.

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

`debug` takes `true`/`false` or a switch argument `${name}`, defaults to `false`, and a valueless switch argument counts as `false`.

### tag {#tag}

```text
cron "0 9 * * *" then script("daily.js") with tag="Daily"
```

`tag` is the script name, its content is used literally, and omitted the name is the filename part of the script path.

### img_url {#img-url}

```text
generic then script("tool.js") with img_url="icon.png"
```

The content of `img_url` is used literally, and omitted there is none.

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

`binary_body_mode` takes `true`/`false`, defaults to `false`, and is for HTTP scripts; `true` means the body is passed in binary, and written together with `requires_body` the body is handed to the script in binary form.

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
