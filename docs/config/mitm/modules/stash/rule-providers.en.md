# Rule providers {#rule-providers}

Rule providers efficiently reference large numbers of rules and support background updates. `rule-providers` declares rule sets by name, referenced afterwards with `RULE-SET` in `rules`:

```yaml
rule-providers:
  extra:
    behavior: domain
    type: inline
    payload:
      - ads.example.com
      - tracker.example.net
  remote:
    behavior: ipcidr
    format: mrs
    url: https://cdn.test/remote.mrs
    interval: 86400
```

## behavior {#behavior}

```yaml
    behavior: domain
```

Values: `domain`, `ipcidr`, `classical`, required; declares the content shape, deciding how each item in [`payload`](#payload) and in remote content is read, alongside the file format [`format`](#format).

Each `classical` item is one policy-less rule, written like a line of `rules` without a policy; the outbound after a match is decided by the policy of the `RULE-SET` line referencing it.

## format {#format}

```yaml
    format: mrs
```

Values: `yaml`, `text`, `mrs`, omitted meaning `yaml`; remote content is read according to `format`, while inline content is interpreted directly by `behavior`; with `behavior: classical` the format is `yaml` or `text`.

## type {#type}

```yaml
    type: inline
```

Values: `inline`, `http`, omitted meaning `http`; `inline` content is written in the item's `payload`, and `http` content is given by its `url`.

## payload {#payload}

```yaml
    payload:
      - ads.example.com
      - tracker.example.net
```

Type: list; required rule-set content for `type: inline`, each item in the shape of `behavior`. A missing `payload` rejects the whole rule set; an empty list is allowed.

## url {#url}

```yaml
    url: https://cdn.test/remote.mrs
```

Type: string; content is read according to `format` and interpreted according to `behavior`, with the update interval given by the item's [`interval`](#interval); required when `type: http` or `type` is omitted; when omitted the rule set has no remote content.

## interval {#interval}

```yaml
    interval: 86400
```

Type: integer (seconds), effective only for remote content; when omitted the update interval is the host default; writing `0` disables updates.
