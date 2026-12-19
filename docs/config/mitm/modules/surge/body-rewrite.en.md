# Body Rewrite {#body-rewrite}

`[Body Rewrite]` rewrites text bodies with regular expressions, or modifies JSON requests and responses with jq.

```text
[Body Rewrite]
http-request ^https?://example\.com/ value abc
http-response ^https?://example\.com/ documents Surge
http-response-jq ^https?://example\.com/ .headers |= with_entries(select(.key | test("^X-") | not))
```

## Regex rewrite {#regex}

Each line starts with `http-request` or `http-response`, followed by a URL regex, a body regex and the replacement; more regex-and-replacement pairs may follow. Replacements support capture references such as `$1`, and `^` and `$` match per line of the body.

The body must be valid UTF-8 text. All matching rules run in order; even when the original request has no body, `^$` can generate one. Module body rewrites are gated: streamed bodies, gRPC, resource pressure, an unsatisfied encoding condition or an unavailable resource lease make them skip, and only lines passing the gates run.

## jq rewrite {#jq}

The third argument of `http-request-jq` and `http-response-jq` is a jq expression. The body must be JSON; when the expression produces no output, the JSON is invalid or the expression fails, the original body is kept (no output produces no notice, invalid JSON logs only at debug, and expression failure logs a warning).

Body rewrites need the complete body buffered and apply only to requests handled by the HTTP engine; HTTPS requires enabling MITM for the host. Lines enter the configuration `mitm.body-rewrite` after the configuration's own lines (modules in module order, lines in line order; omitting this section leaves the list unchanged). All matching lines run in order, later lines seeing the body changed by earlier ones. Body rewrites run before HTTP scripts, so scripts receive the rewritten body.
