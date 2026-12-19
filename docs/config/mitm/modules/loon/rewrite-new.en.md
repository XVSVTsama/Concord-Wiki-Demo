# Rewrite (new syntax) {#rewrite-new}

```text
request if <condition> then <action>[ | <action>…]
response if <condition> then <action>[ | <action>…]
```

The new Rewrite syntax applies to HTTP and already-decrypted HTTPS, and runs before rule matching. Each entry consists of a phase, a condition and Actions; Actions on one line execute from left to right separated by `|`.

The `request` phase can read the URL, request method and request headers; the `response` phase can also read the response status code and response headers. An ordinary Rewrite cannot mix request Actions and response Actions; `response.body.mock(...)` is an exception, see [Mock Body](#body-mock) for the specific restrictions.

```text
request if ${request.method} == "POST" then request.header.set("X-Env", "prod")
request if ${url} ~= /api/ then reject(403)
```

## Combination

```text
request if ${request.method} == "POST" && ${url} ~= /api/ then reject(403)
request if ${url} ~= /api/ || ${url} ~= /cdn/ then reject(403)
request if ${request.method} == "POST" && ${url} ~= /^https:\/\/api\.example\.com\// then request.header.set("X-Env", "prod")
response if ${response.status} == 200 && ${response.header['Content-Type']} ~= /^application\/json/ then response.json.delete("data.ads")
```

`&&` combines before `\|\|`; the condition objects of a `request` line do not include the response status or response headers, inside `\|\|` and parenthesised groups URL tests and header tests are separate and request-header tests and response-header tests are separate, and a top-level `&&` can join different objects.

## == {#equals}

```text
request if ${request.method} == "POST" then request.header.set("X-Env", "prod")
```

Holds when the variable and the value are equal.

## ~= {#regex-match}

```text
request if ${url} ~= /^https:\/\/api\.example\.com\// then reject(403)
request if ${url} ~= ${pattern} then reject(403)
```

The regex flags are `i`, `m`, and `s`, written after the regex; the regex can also be given by a string argument, as in `${url} ~= ${pattern}`.

## ${url} {#url}

```text
request if ${url} ~= /^https:\/\/api\.example\.com\// then reject(403)
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then url.replace("https://new.example.com${m.1}")
```

`${url}` is the request URL; the value of `==` is a string and holds when the whole string is equal, and the value of `~=` is a regex and holds when the regex matches in the URL. `url.replace` and `redirect` are written after a single URL regex test, whose captures the target string can reference.

## ${request.method} {#request-method}

```text
request if ${request.method} == "POST" && ${url} ~= /api/ then request.header.set("X-Env", "prod")
response if ${request.method} == "POST" && ${url} ~= /api/ then response.json.delete("data.ads")
```

`${request.method}` is the request method; the value of `==` is a string (such as `"POST"`) and the value of `~=` is a regex judged against the method text. Both request and response lines can test the request method.

## ${response.status} {#response-status}

```text
response if ${response.status} == 200 && ${url} ~= /api/ then response.json.delete("data.ads")
```

`${response.status}` is the response status code, used only in `response` lines; the value of `==` is a number (such as `200`) and the value of `~=` is a regex judged against the numeric text of the status code.

## ${request.header['X-Env']} {#request-header}

```text
request if ${request.header['X-Env']} == null && ${url} ~= /api/ then request.header.set("X-Env", "prod")
request if ${request.header['X-Env']} ~= /^prod$/ && ${url} ~= /api/ then reject(403)
```

`${request.header['<name>']}` is the value of the request header named `<name>`; `== null` means that header does not exist, and the value of `~=` is a regex judged against the header value, where `^` and `$` in the regex are the start and end of the header value.

## ${response.header['Content-Type']} {#response-header}

```text
response if ${response.header['Content-Type']} ~= /^application\/json/ && ${url} ~= /api/ then response.json.delete("data.ads")
```

`${response.header['<name>']}` is the value of the response header named `<name>`, used only in `response` lines; `==`, `== null`, and `~=` mean the same as for request headers.

## ${enabled} {#argument-name}

```text
response if ${enabled} == true && ${url} ~= /api/ then response.json.delete("data.ads")
```

`${argument-name}` is the value of an argument declared in `[Argument]`, of the declared type (boolean for `switch`, number for `type=number`, string otherwise); the value of `==` is of the same type as the argument, for a string argument the value of `~=` is a regex judged against the argument text, and an argument test is judged by the current argument value when the module is read and combines with the other tests by `&&` and `\|\|`.

```text
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then url.replace("https://new.example.com${m.1}")
```

## as m {#as-capture}

```text
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then url.replace("https://new.example.com${m.1}")
```

A capture name differs from argument names, and capture names differ from each other.

## ${m.1} {#capture-group}

```text
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then url.replace("https://new.example.com${m.1}")
```

`${<name>.<group-number>}` is used in the target string of `url.replace` / `redirect`; group numbers start from 0, `0` is the whole match and `1` onwards are the regex capture groups, `(?:…)` has no group number, and a named group has a group number.

```text
response if ${url} ~= /api/ then response.header.set("X-Env", "prod") | response.json.delete("data.ads")
```

Executed in written order; `request.…` actions act in `request` lines and `response.…` in `response` lines.

## request.…

```text
request if ${url} ~= /api/ then request.header.set("X-Env", "prod")
```

## response.…

```text
response if ${url} ~= /api/ then response.header.set("X-Env", "prod")
```

## Array form

```text
response if ${url} ~= /api/ then response.header.set(["X-A", "X-B"], ["1", "2"])
```

Every argument is an array, of the same non-empty length, and each group corresponds in array order and acts in turn.

## JSON values

```text
response if ${url} ~= /api/ then response.json.add("data.vip", true)
response if ${url} ~= /api/ then response.json.add("data.level", ${level})
```

A value is a string, a number, `true` / `false` / `null`, or an argument `${name}` (type kept).

## Key path

```text
response if ${url} ~= /api/ then response.json.add("data.ads[0]", true)
response if ${url} ~= /api/ then response.json.add("$.data.level", 3)
```

## url.replace {#url-replace}

```text
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then url.replace("https://new.example.com${m.1}")
```

Rewrites the request URL and continues sending; in the target string `${argument-name}` is the text of the argument value and `${<capture-name>.<group-number>}` is a capture group, written after a single URL regex test, and the condition objects do not include the response.

## redirect {#redirect}

```text
request if ${url} ~= /^https:\/\/old\.example\.com(\/.*)$/ as m then redirect(302, "https://new.example.com${m.1}")
```

Redirects to the target string with that status code, with capture and argument references as in `url.replace`; written after a single URL regex test, and the condition objects do not include the response.

## reject {#reject}

```text
request if ${url} ~= /ads/ then reject(403, "blocked")
```

Answers with that status code, the body empty when omitted, the status code from 200 to 599; the condition objects do not include the response, and on a match it answers at once without sending upstream.

## reject_img {#reject-img}

```text
request if ${url} ~= /ads/ then reject_img(200)
```

Answers a 1×1 GIF with that status code, the status code from 200 to 599, and the condition objects do not include the response.

## reject_dict {#reject-dict}

```text
request if ${url} ~= /ads/ then reject_dict(200)
```

Answers `{}` with that status code, the status code from 200 to 599, and the condition objects do not include the response.

## reject_array {#reject-array}

```text
request if ${url} ~= /ads/ then reject_array(200)
```

Answers `[]` with that status code, the status code from 200 to 599, and the condition objects do not include the response.

## reject_video {#reject-video}

```text
request if ${url} ~= /ads/ then reject_video(200)
```

Answers an empty `video/mp4` body with that status code, the status code from 200 to 599, and the condition objects do not include the response.

## request.header.add {#header-add}

```text
request if ${url} ~= /api/ then request.header.add("X-Env", "prod")
request if ${url} ~= /api/ then request.header.add(["X-A", "X-B"], ["1", "2"])
```

Adds a header to the request headers, and where a header of the same name already exists the new value coexists with the old.

## response.header.add {#response-header-add}

```text
response if ${url} ~= /api/ then response.header.add("X-Env", "prod")
response if ${url} ~= /api/ then response.header.add(["X-A", "X-B"], ["1", "2"])
```

Adds a header to the response headers, and where a header of the same name already exists the new value coexists with the old.

## request.header.set {#header-set}

```text
request if ${url} ~= /api/ then request.header.set("X-Env", "prod")
request if ${url} ~= /api/ then request.header.set(["X-A", "X-B"], ["1", "2"])
```

Deletes headers of the same name and then adds, so that header ends with the one given value.

## response.header.set {#response-header-set}

```text
response if ${url} ~= /api/ then response.header.set("X-Env", "prod")
response if ${url} ~= /api/ then response.header.set(["X-A", "X-B"], ["1", "2"])
```

Deletes headers of the same name and then adds, so that header ends with the one given value.

## request.header.del {#header-del}

```text
request if ${url} ~= /api/ then request.header.del("Server")
```

Deletes that request header.

## response.header.del {#response-header-del}

```text
response if ${url} ~= /api/ then response.header.del("Server")
```

Deletes that response header.

## request.header.replace {#header-replace}

```text
request if ${url} ~= /api/ then request.header.replace("Server", /nginx/, "concord")
request if ${url} ~= /api/ then request.header.replace(["Server", "X-Env"], [/nginx/, /prod/], ["concord", "dev"])
```

Applies a regex replacement to the value of a request header, and `$1` and the like in the replacement string are capture groups of that regex.

## response.header.replace {#response-header-replace}

```text
response if ${url} ~= /api/ then response.header.replace("Server", /nginx/, "concord")
response if ${url} ~= /api/ then response.header.replace(["Server", "X-Env"], [/nginx/, /prod/], ["concord", "dev"])
```

Applies a regex replacement to the value of a response header, and `$1` and the like in the replacement string are capture groups of that regex.

## request.body.replace {#body-replace}

```text
request if ${url} ~= /api/ then request.body.replace(/"ad":true/, "\"ad\":false")
request if ${url} ~= /api/ then request.body.replace([/"ad":true/, /"banner":true/], ["\"ad\":false", "\"banner\":false"])
```

Applies a regex replacement to the request body, and `$1` and the like in the replacement string are capture groups of that regex; multiple pairs act on the same body in turn.

## response.body.replace {#response-body-replace}

```text
response if ${url} ~= /api/ then response.body.replace(/"ad":true/, "\"ad\":false")
response if ${url} ~= /api/ then response.body.replace([/"ad":true/, /"banner":true/], ["\"ad\":false", "\"banner\":false"])
```

Applies a regex replacement to the response body, and `$1` and the like in the replacement string are capture groups of that regex; multiple pairs act on the same body in turn.

## request.json.add {#json-add}

```text
request if ${url} ~= /api/ then request.json.add("data.vip", true)
request if ${url} ~= /api/ then request.json.add(["data.vip", "data.level"], [true, 3])
```

Writes the value to a key path of the request JSON, written even where the path does not exist and overwriting an existing value; the array form acts on the same body in turn.

## response.json.add {#response-json-add}

```text
response if ${url} ~= /api/ then response.json.add("data.vip", true)
response if ${url} ~= /api/ then response.json.add(["data.vip", "data.level"], [true, 3])
```

Writes the value to a key path of the response JSON, written even where the path does not exist and overwriting an existing value; the array form acts on the same body in turn.

## request.json.replace {#json-replace}

```text
request if ${url} ~= /api/ then request.json.replace("data.vip", true)
request if ${url} ~= /api/ then request.json.replace(["data.vip", "data.level"], [true, 3])
```

Writes the value to a key path of the request JSON; where the path does not exist or the current value is `null` it is not written.

## response.json.replace {#response-json-replace}

```text
response if ${url} ~= /api/ then response.json.replace("data.vip", true)
response if ${url} ~= /api/ then response.json.replace(["data.vip", "data.level"], [true, 3])
```

Writes the value to a key path of the response JSON; where the path does not exist or the current value is `null` it is not written.

## request.json.delete {#json-delete}

```text
request if ${url} ~= /api/ then request.json.delete("data.ads")
```

Deletes that path of the request JSON.

## response.json.delete {#response-json-delete}

```text
response if ${url} ~= /api/ then response.json.delete("data.ads")
```

Deletes that path of the response JSON.

## request.json.jq {#json-jq}

```text
request if ${url} ~= /api/ then request.json.jq("del(.data.ads)")
```

Transforms the request JSON body with a jq expression, where `${argument-name}` is the text of the argument value.

## response.json.jq {#response-json-jq}

```text
response if ${url} ~= /api/ then response.json.jq("del(.data.ads)")
```

Transforms the response JSON body with a jq expression, where `${argument-name}` is the text of the argument value.

## request.json.jq_file {#json-jq-file}

```text
request if ${url} ~= /api/ then request.json.jq_file("clean.jq")
```

The expression is that file's content, acting on the request JSON body.

## response.json.jq_file {#response-json-jq-file}

```text
response if ${url} ~= /api/ then response.json.jq_file("clean.jq")
```

The expression is that file's content, acting on the response JSON body.

## request.body.mock {#body-mock}

```text
request if ${url} ~= /api\/submit/ then request.body.mock("json", "{\"ok\":true}")
```

`request.body.mock` sends the data upstream in place of the request body.

The content type takes the same allowed values as the legacy `data-type`.

The request mock carries no status code.

The final boolean is the base64 flag; when `true`, the data is base64-encoded data.

The condition objects do not include the response.

## response.body.mock {#response-body-mock}

```text
response if ${url} ~= /api\/config/ then response.body.mock("json", "{\"ads\":false}", 200)
response if ${url} ~= /logo/ then response.body.mock("png", "iVBORw0KGgo=", 200, true)
response if ${url} ~= /api\/config/ then response.header.set("X-Env", "prod") | response.body.mock("json", "{\"ads\":false}", 200)
```

`response.body.mock` answers directly with the data.

The content type takes the same allowed values as the legacy `data-type`.

The response mock status code defaults to 200 and runs from 200 to 599.

The final boolean is the base64 flag; when `true`, the data is base64-encoded data.

A response mock is alone in its line or in the same line as `response.header.…`; one response mock per line.

The condition objects do not include the response.

## request.body.mock_file {#body-mock-file}

```text
request if ${url} ~= /api\/config/ then request.body.mock_file("json", "config.json")
request if ${url} ~= /logo/ then request.body.mock_file("png", "logo.txt", 200, true)
```

The data is that file's content; when the base64 flag is `true`, the file content is base64-encoded data.

## response.body.mock_file {#response-body-mock-file}

```text
response if ${url} ~= /api\/config/ then response.body.mock_file("json", "config.json")
response if ${url} ~= /logo/ then response.body.mock_file("png", "logo.txt", 200, true)
```

The data is that file's content; when the base64 flag is `true`, the file content is base64-encoded data.

## "${host}\n" {#double-quoted-string}

```text
response if ${url} ~= /api/ then response.header.set("X-Host", "${host}\n")
```

In a double-quoted string `${argument-name}` stands for the text of the argument value, number and boolean arguments likewise in their text form, and `\${` is a literal `${`, not an argument reference; `\n`, `\r`, and `\t` are escape forms, and any other `\x` stands for `x`.

## `${host}` {#backtick-string}

```text
response if ${url} ~= /api/ then response.header.set("X-Host", `${host}`)
response if ${url} ~= /api/ then response.header.set("X-Env", `prod`)
```

A backtick string's content is used literally, `${}` is not an argument reference, and two backticks stand for one backtick; the script path and the values of `tag` and `img_url` are fixed strings, and a double-quoted string without an argument reference is the same as a backtick string.