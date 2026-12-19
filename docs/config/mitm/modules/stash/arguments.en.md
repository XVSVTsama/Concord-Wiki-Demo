# Override parameters {#arguments}

`arguments` declares fillable parameters for an override. Parameters take effect only in the current override and are not written into the final configuration; reference them in the override body as [`${args.region}`](#args-fill), and declaration order is the form's display order:

```yaml
arguments:
  region:
    type: select
    title: Region
    default: HK
    options:
      - value: HK
        label: Hong Kong
      - JP
  retries:
    type: input
    value-type: integer
    default: 3
  verbose:
    type: switch
```

## type {#type}

```yaml
    type: select
```

Values: `input`, `select`, `switch`, omitted meaning `input`. `input` is a text box, `select` a single-choice list, and `switch` a toggle; a switch value is boolean.

## title {#title}

```yaml
    title: Region
```

Type: string, omitted meaning empty; the argument's title, independent of the argument name, references writing the name and `title` taking no part in `${args.<name>}` matching.

## description {#description}

```yaml
    description: Region
```

Type: string, omitted meaning empty; it changes neither the argument value nor reference matching.

## default {#default}

```yaml
    default: HK
```

Type: any scalar (string, number, boolean), omitted meaning empty, or `false` under `type: switch`; the argument's value when none is chosen, a chosen value taking precedence.

## options {#options}

```yaml
    options:
      - value: HK
        label: Hong Kong
      - JP
```

Type: list, empty when omitted; it gives the `type: select` options in option order, each item written as a scalar or `{value, label}`; for a mapping item only `value` is read, and `label` is not kept as an option value. When all options are integers the argument value is a number, of number type at whole-string references.

## value-type {#value-type}

```yaml
    value-type: integer
```

Values: `integer`; when omitted the argument value is a string (except a `select` whose `options` are all integers). `value-type: integer` makes the argument value accept any JSON Number—a number at whole-string references and the number's text inside a string—without checking that it is an integer.

## ${args.region} {#args-fill}

`${args.<name>}` may appear only in values of the override body, not in key names, display fields or parameter declarations. References recursively fill strings in mappings and lists; user-provided content is not expanded again. A reference ends as the chosen value, or the declared `default` when none is chosen, and one string may hold several references, substituted one by one:

```yaml
http:
  script:
    - match: ^https://api\.example\.com/
      name: clean
      type: response
      timeout: "${args.retries}"
      argument: "region=${args.region}"
```

### Whole-string references {#args-whole-string}

```yaml
      timeout: "${args.retries}"
```

The final value keeps the argument type: boolean for `switch`, number for numeric arguments, string otherwise.

### In-string references {#args-in-string}

```yaml
      argument: "region=${args.region}"
```

That spot is the value's text.

### `${args.region|json}` {#args-json}

```yaml
      argument: "${args.region|json}"
```

`|json` makes that spot the value's JSON form: strings quoted with special characters escaped, and booleans and numbers output as JSON.

### `$${args.region}` {#args-escaped}

```yaml
      argument: "$${args.region}"
```

It ends as the literal text `${args.region}`.

### `${args.undeclared}` {#args-undeclared}

```yaml
      argument: "${args.undeclared}"
```

An undeclared reference ends as that reference text.

## YAML anchors and merge keys {#yaml-anchors}

An alias (`*name`) ends as the contents at the anchor (`&name`); a merge key (`<<`) brings the merged mapping's keys into the current mapping, its value a mapping or list of mappings:

```yaml
http:
  script:
    - &clean
      name: clean
      type: response
      match: ^https://api\.example\.com/
    - <<: *clean
      name: clean-copy
```

The second item above ends as `name: clean-copy` plus the anchor's `type` and `match`; a same-named key takes the explicitly written value, and with a list of mappings the earlier mapping's value.
