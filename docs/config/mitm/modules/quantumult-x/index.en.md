---
description: "Concord MITM Quantumult X snippets: sections and bare lines, MITM keys, filter rules, rewrites and task line forms."
---

# Quantumult X snippets {#quantumult-x}

### MITM key {#form-mitm-key}

```text
hostname = *.example.com
```

### Rewrite {#form-rewrite}

```text
^https://ads\.example\.com/ url reject-dict
```

### Filter rule {#form-filter}

```text
host-suffix, ads.example.com, reject
```

### Task {#form-task}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### Line form and section name {#form-and-section}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

## Sections and bare lines {#sections}

```text
[rewrite_local]
[filter_local]
[task_local]
[mitm]
```

[Sections and bare lines](sections.md)

## `[rewrite_local]` {#rewrite-local}

[`[rewrite_local]`](rewrite-local.md)

## `[filter_local]` {#filter-local}

[`[filter_local]`](filter-local.md)

## `[task_local]` {#task-local}

[`[task_local]`](task-local.md)

## MitM section {#mitm-section}

[MitM section](mitm-section.md)

## MitM keys {#mitm-keys}

Bare lines or the `[mitm]` section both accept: `hostname`, `skip_validating_cert`, `skip_src_ip`; only the `[mitm]` section accepts: `hostname-disabled`, `h2`, `skip-server-cert-verify`, `client-source-address`.

[MitM keys](mitm.md)

## Filter rules {#filter}

[Filter rules](filter.md)

## Rewrites {#rewrite}

[Rewrites](rewrite.md)

## Tasks {#task}

[Tasks](task.md)
