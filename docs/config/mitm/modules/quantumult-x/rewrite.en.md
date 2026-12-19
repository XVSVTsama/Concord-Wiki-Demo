# Rewrites {#rewrite}

```text
<URL regex> url <type> …
<URL regex> <request-header regex> url-and-header <type> …
```

### Type case {#type-case}

Types are case-insensitive.

### URL regex {#url-regex}

The URL regex contains no spaces; it matches when it matches any part of the full URL.

### Regex case {#regex-case}

Regexes are case-sensitive by default; `(?i)` makes one case-insensitive.

### Where the types land {#rewrite-targets}

The types land in `mitm.url-rewrite`, `mitm.header-rewrite`, `mitm.body-rewrite`, `mitm.map-local`, and `mitm.script`.

**request-header rewrite → URL rewrite and Map Local → request-body rewrite → request scripts**

**response-header rewrite → response-body rewrite → response scripts**

The processing order is as for the profile's own lines.

### Only the first runs {#first-only}

`url-rewrite` and `map-local` run only the first matching line.

### All run {#all-run}

`header-rewrite` and `body-rewrite` run all matching lines in list order; later lines see what earlier ones changed.

- [URL conditions](rewrite-url.md)
- [Reject actions](rewrite-reject.md)
- [Redirects](rewrite-redirect.md)
- [Header rewrite](rewrite-header.md)
- [Body rewrite](rewrite-body.md)
- [`echo-response`](rewrite-echo-response.md)
- [Script types](rewrite-script.md)
