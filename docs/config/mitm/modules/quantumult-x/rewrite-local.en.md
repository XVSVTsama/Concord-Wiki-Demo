# `[rewrite_local]` {#rewrite-local}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
host-suffix, ads.example.com, reject
```

### Reading by form {#rewrite-local-forms}

### When omitted {#rewrite-local-omitted}

Rewrite lines may also sit as bare lines or in either of the other two `_local` sections; the effect is the same.

### The name does not limit the forms {#rewrite-local-name}

### Filter-rule lines {#rewrite-local-filter}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

A filter-rule line enters the rule table; its place is before the profile's rules.

### Rewrite lines {#rewrite-local-rewrite}

```text
[rewrite_local]
^https://ads\.example\.com/ url reject-dict
```

URL rewrites enter `mitm.url-rewrite`; header rewrites, body rewrites, Map Local, and scripts enter `mitm.header-rewrite`, `mitm.body-rewrite`, `mitm.map-local`, and `mitm.script` respectively.

### MITM key lines {#rewrite-local-mitm-key}
