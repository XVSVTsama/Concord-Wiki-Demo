# body-rewrite {#http-body-rewrite}

HTTP body rewriting matches requests by URL regex and modifies the request body or response body. Type: list; each item is written as "URL regex, action, expression", executing in configuration order, with later rules seeing the body produced by earlier rules. Stash handles compressed bodies automatically.

```yaml
http:
  body-rewrite:
    - '^https://api\.example\.com/ response-replace-regex old new'
    - '^https://api\.example\.com/ response-jq del(.debug) | .name = "Stash"'
    - '^https://api\.example\.com/ response-json-replace data.name "Stash"'
    - '^https://api\.example\.com/ response-json-add meta.enabled true'
    - '^https://api\.example\.com/ response-json-del debug internal.trace'
```

## `^https://api\.example\.com/ response-jq del(.ads)` {#body-rewrite-form}

Actions starting with `request-` modify the request body, and those starting with `response-` modify the response body.

## Key paths {#body-rewrite-key-path}

JSON action paths do not need a leading dot and may access array elements with `items[0].name`. Values are written as jq/JSON literals, as a single argument containing no spaces.

## replace-regex {#body-rewrite-replace-regex}

`request-replace-regex` and `response-replace-regex` accept one or more "regex replacement" argument pairs. Each regex matches globally and pairs execute in written order; the replacement may use `$1`, `${1}`, `$0` and `$$`.

## jq {#body-rewrite-jq}

`request-jq` and `response-jq` take the body as JSON input and produce a new JSON body with a jq expression; assignments, deletions, filters and pipes may be combined. When the body is not valid JSON the original is kept.

## json-add {#body-rewrite-json-add}

The action format is "path value [path value ...]"; writes when the path is missing or its current value is `null`, while an existing non-`null` value is kept.

## json-replace {#body-rewrite-json-replace}

The action format is "path value [path value ...]"; replaces only when the current value is neither `null` nor `false`.

## json-del {#body-rewrite-json-del}

The action format is "path [path ...]"; deletes only when the current value is neither `null` nor `false`.
