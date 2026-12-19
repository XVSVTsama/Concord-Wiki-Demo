# Header Rewrite {#header-rewrite}

`[Header Rewrite]` modifies HTTP headers before a request is forwarded or before a response is returned.

```text
[Header Rewrite]
http-request ^http://example.com header-add DNT 1
http-request ^http://example.com header-del Cookie
http-request ^http://example.com header-replace User-Agent Unknown
http-response ^http://example.com header-replace-regex Date 2022 2023
```

Each line gives the direction, URL regex, action, field and argument in that order; `header-text-replace` is an exception: it takes no field name, and the whole-head regex and replacement text follow the action directly. The direction may be omitted, in which case it is `http-request`. HTTPS requires enabling MITM for the host.

## Actions {#actions}

| Action | Effect |
| --- | --- |
| `header-add` | Appends a header line, even when the field already exists |
| `header-del` | Deletes that field |
| `header-replace` | Replaces the field value; does nothing when the field does not exist |
| `header-replace-regex` | Replaces the field value using a regex and replacement template; does nothing when the field does not exist |
| `header-text-replace` | Applies a regex replacement to the whole request head or response head text (including the request line or status line); it may change the method, path or status code, but not Host |

```text
[Header Rewrite]
^http://example.com header-del DNT
^http://example.com header-add DNT 1
```

To replace when present and add when absent, use `header-del` followed by `header-add` as in the example above. `Content-Length` or `Transfer-Encoding` is rejected directly while parsing and the line does not take effect; do not use rewrites to change message framing.
