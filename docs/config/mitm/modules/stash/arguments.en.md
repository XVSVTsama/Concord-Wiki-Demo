# Override parameters {#arguments}

`arguments` maps argument names to declarations, each name a key whose value is a mapping of the keys below, values chosen when the override is enabled, references written as [`${args.region}`](#args-fill):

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

Values: `input`, `select`, `switch`, omitted meaning `input`; a `switch` value is boolean, and `switch` and numeric arguments keep their boolean/number type at whole-string references while other arguments are strings, see [fill](#args-fill).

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

Type: list, omitted meaning empty; it gives the `type: select` options in option order, each item a scalar or `{value, label}`, and when all options are integers the argument value is a number, of number type at whole-string references.

## value-type {#value-type}

```yaml
    value-type: integer
```

Values: `integer`, omitted meaning the argument value is a string (except a `select` whose `options` are all integers); `value-type: integer` makes the value a number, a number at whole-string references and the number's text within a string.

## ${args.region} {#args-fill}

A `${args.<name>}` reference ends as the chosen value, or the declared `default` when none is chosen; references appear in strings in mapping values and list items, nested mappings and lists fill likewise, mapping key names do not fill, and one string may hold several references, substituted one by one:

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

That spot is the value's JSON form: strings quoted, booleans and numbers in their JSON form.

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
