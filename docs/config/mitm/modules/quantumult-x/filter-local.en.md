# `[filter_local]` {#filter-local}

```text
[filter_local]
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
```

### Reading by form {#filter-local-forms}

### When omitted {#filter-local-omitted}

Filter-rule lines may also sit as bare lines or in either of the other two `_local` sections; the effect is the same.

### Filter-rule lines {#filter-local-filter}

Filter-rule lines enter the rule table, before the profile's rules, keeping their order in the snippet; see [Filter rules](filter.md).

### Rewrite and task lines {#filter-local-other}

Rewrite lines in the section enter the rewrite lists; task lines enter `mitm.script`.

### MITM key lines {#filter-local-mitm-key}
