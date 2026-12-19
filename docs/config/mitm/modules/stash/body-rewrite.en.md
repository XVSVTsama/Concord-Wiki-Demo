# body-rewrite {#http-body-rewrite}

Type: list, one string per item. Omitted: no body-rewrite entries.

```yaml
http:
  body-rewrite:
    - ^https://api\.example\.com/ response-jq del(.ads)
    - ^https://api\.example\.com/ response-json-del data.ads
    - ^https://api\.example\.com/ response-replace-regex "ad":true "ad":false
```

## `^https://api\.example\.com/ response-jq del(.ads)` {#body-rewrite-form}

The stage is `request` or `response`; all matching items run in list order, later items seeing earlier body changes.

## Key paths {#body-rewrite-key-path}

Key paths follow Loon, as in `data.ads[0].id`, with an optional `$` or `$.` prefix; a value written by `json-add` or `json-replace` is that JSON value when written as JSON, otherwise that string.

## replace-regex {#body-rewrite-replace-regex}

Arguments are regex-and-replacement pairs, possibly several, each pair without spaces and the replacement able to reference capture groups; pairs run in turn, each seeing the previous result.

## jq {#body-rewrite-jq}

The argument is a jq expression, taken as the rest of the line and allowed to contain spaces; jq runs on the body.

## json-add {#body-rewrite-json-add}

Arguments are key-path-and-value pairs; only paths that are missing or `null` are written.

## json-replace {#body-rewrite-json-replace}

Arguments are key-path-and-value pairs; only paths neither `null` nor `false` are touched.

## json-del {#body-rewrite-json-del}

The argument is a key path; only paths neither `null` nor `false` are deleted.
