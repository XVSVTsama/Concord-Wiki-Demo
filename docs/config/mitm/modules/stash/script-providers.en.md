# Script management {#script-providers}

`script-providers` gives script code by name; its keys correspond to the `name` of `http.script` and `cron.script`, and the same script may be referenced from several places:

```yaml
script-providers:
  clean:
    url: https://cdn.test/clean.js
  daily:
    payload: |
      $done();
```

The script body is taken from one of the item's `url`, `path` and `payload`; a module selects them in that order.

## url {#url}

```yaml
    url: https://cdn.test/clean.js
```

Type: string. When omitted, the item's `path` is used, and failing that its `payload`.

## path {#path}

```yaml
    path: clean.js
```

Type: string. When starting with `http://` or `https://` it is read as a remote URL; any other value must correspond to a module attachment, and a missing attachment makes the script rejected or ignored. When omitted the item's `payload` is used; when `url` is given, `url` wins.

## payload {#payload}

```yaml
    payload: |
      $done();
```

Type: string, the full script text. When omitted the script body comes from the item's `url` or `path`.
