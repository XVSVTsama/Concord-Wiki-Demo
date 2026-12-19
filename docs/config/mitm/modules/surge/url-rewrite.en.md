# URL Rewrite {#url-rewrite}

`[URL Rewrite]` matches the full request URL with a regex and can rewrite it in place, return a redirect or reject the request.

```text
[URL Rewrite]
^http://www\.google\.cn http://www.google.com header
^http://yachen\.com https://yach.me 302
^http://ad\.com/ad\.png _ reject
```

Each line gives the regex, replacement value and type in that order; when the type is omitted it is `header`. The replacement supports capture references such as `$1`. Only requests handled by the HTTP engine apply; HTTPS requires enabling MITM for the host.

## `header` {#header}

Modifies the request directly and, when needed, sends it to the new host; the client receives no redirect response. When several rules match, only the first one runs. The replacement URL must be a valid `http` or `https` URL.

```text
^http://www\.google\.cn http://www.google.com header
```

## `302` and `307` {#redirect}

Returns a redirect response to the client with the replacement value as `Location`. `307` preserves the original request method and body; `302` does not guarantee this.

```text
^http://api\.example\.com/v1 https://api.example.com/v2 307
```

## `reject` {#reject}

Rejects the request on a match; the replacement value is ignored and `_` is used as a placeholder.
