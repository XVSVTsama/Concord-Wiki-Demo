# Sections and bare lines {#sections}

### Section header {#section-header}

```text
[rewrite_local]
```

Section names are case-insensitive, and spaces around the name do not count.

### Empty and comment lines {#empty-and-comment}

Empty lines have no effect; comment lines have no effect.

### The four forms {#four-forms}

```text
hostname = *.example.com
host-suffix, ads.example.com, reject
^https://ads\.example\.com/ url reject-dict
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### The form decides the list {#form-decides-list}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
[filter_local]
^https://ads\.example\.com/ url reject-dict
```

A line's form decides which list of the profile it lands in; the section it sits in does not change that: a filter-rule line inside `[rewrite_local]` still enters the rule table, and a rewrite line inside `[filter_local]` still enters the corresponding rewrite list.

### Order within a list {#order-in-list}

## Bare lines {#bare-lines}

### Position {#bare-position}

Each line before the first section header is a bare line.

### Reading by form {#bare-forms}

### When omitted {#bare-omitted}

In a snippet without bare lines, each line is read by the section it sits in; the effect is the same.

### MITM keys among bare lines {#bare-mitm-keys}

```text
hostname = *.example.com
skip_validating_cert = true
skip_src_ip = 192.168.1.10
```

See [MITM keys](mitm.md).

### The other forms {#bare-other-forms}

Filter-rule, rewrite, and task lines are in [Filter rules](filter.md), [Rewrites](rewrite.md), and [Tasks](task.md).

### Merged order {#bare-order}

Bare lines and section lines enter the same lists; they are ordered by their position in the snippet, not grouped by position kind.
