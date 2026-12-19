# header-rewrite {#http-header-rewrite}

HTTP header rewriting can add, delete or replace request and response headers. Type: list, one string per item, executed in configuration order.

```yaml
http:
  header-rewrite:
    - ^https://api\.example\.com/ request-add X-Client stash
    - ^https://api\.example\.com/ response-del X-Ad
    - ^https://api\.example\.com/ response-replace-regex Server nginx concord
```

## `^https://api\.example\.com/ request-add X-Client stash` {#header-rewrite-form}

The stage is `request` or `response`; all matching items run in list order, later items seeing earlier header changes, and header names match case-insensitively.

## add {#header-rewrite-add}

The value is the rest of the line and may contain spaces; it appends one header, coexisting with an existing one of the same name.

## del {#header-rewrite-del}

No value is written; all values of the header are deleted.

## replace {#header-rewrite-replace}

The value is the rest of the line and may contain spaces; it replaces all values of the header with this one.

## replace-regex {#header-rewrite-replace-regex}

The value is `<regex> <replacement>`; regex replacement runs on each value of the header, replacing every match, and the replacement may contain spaces and capture-group references.
