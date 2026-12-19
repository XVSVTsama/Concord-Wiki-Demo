---
description: "Concord MITM modules: recognition, merge order and module-policy for the Surge, Loon, Quantumult X and Stash formats."
---

# Modules {#index}

```{.yaml linenums="1"}
mitm:
  enable: true
  modules:
    - name: example
      path: example.sgmodule
```

```{.yaml linenums="1"}
mitm:
  enable: true
  modules:
    - name: inline-example
      text: |
        [MITM]
        hostname = %APPEND% *.example.com
```

`mitm.modules` lists modules. Concord reads modules in the Surge, Loon, Quantumult X and Stash formats. One of `path` and `text` is given.

## Surge {#format-surge}

```text
#!name=example
[MITM]
hostname = %APPEND% *.example.com
```

`.sgmodule`, sectioned text, `#!arguments` declares arguments. [Surge modules](surge/index.md)

## Loon {#format-loon}

```text
[Rewrite]
```

Plugin: Surge sections plus `[Rewrite]`, `[Argument]` and new-style lines. [Loon plugins](loon/index.md)

## Quantumult X {#format-quantumult-x}

```text
[rewrite_local]
```

Snippet: bare lines and sections such as `[rewrite_local]`. [Quantumult X snippets](quantumult-x/index.md)

## Stash {#format-stash}

```text
http:
```

`.stoverride`, YAML override. [Stash overrides](stash/index.md). The format is recognized from the content; see [Format recognition](recognition.md#recognition).

## name {#name}

```yaml
modules:
  - name: example
    path: example.sgmodule
```

The module name, a string, empty by default, unique among modules.

## path {#path}

The module file path, a string with no default, relative to the `mitm/` directory under the home directory.

## text {#text}

```yaml
modules:
  - name: inline-example
    text: |
      [MITM]
      hostname = %APPEND% *.example.com
```

The module's full text, a string with no default, written directly in the configuration. An alternative to `path`; if both are given, `text` takes precedence.

## enabled {#enabled}

```yaml
modules:
  - name: example
    path: example.sgmodule
    enabled: false
```

Whether the module is enabled, a boolean, on by default (`true`). When off (`false`), the module's content is not merged in, and remote files it references are not fetched.

## arguments {#arguments}

```{.yaml linenums="1"}
mitm:
  modules:
    - name: example
      path: example.sgmodule
      arguments:
        host: api.example.com
        on: true
```

Parameter values passed to the module, a mapping, empty by default. Keys are parameter names and values are the values given to those parameters.

### Scalar values {#arguments-scalars}

Values serve as parameter values in text form. YAML scalars such as booleans and numbers count in their text form.

### null {#arguments-null}

A `null` parameter value is empty.

### Parameter type {#arguments-type}

A parameter's type is decided by the module's own declaration; see the format pages.

### Declared parameters not given {#arguments-default}

Declared parameters not given here take the declaration's default value.

## attachments {#attachments}

```yaml
modules:
  - name: example
    path: example.sgmodule
    attachments:
      clean.js: clean.js
```

A mapping from relative paths referenced by the module to files in the resource directory, empty by default. Keys are the relative paths written in the module, and values are file names in `mitm/resources/` under the home directory.

### Relative path references {#attachments-references}

scripts, Map Local files, jq files, rule sets Relative path references such as the above are mapped to actual files through this mapping.

### URL references {#attachments-url-references}

For `http://`/`https://` URL references, see [Remote files](merge-order.md#remote-files-ready).

## module-policy {#module-policy}

```{.yaml linenums="1"}
mitm:
  module-policy:
    Proxy: proxy-group-name
```

`module-policy` is written under `mitm` and applies to all modules. A mapping from module policy names to configuration outbound names, empty by default.

### Mapped names {#module-policy-mapped}

Policy names in module rules are mapped through this to outbound names in the configuration.

### Unmapped names {#module-policy-unmapped}

Unmapped names correspond to outbounds of the same name.

### Built-in policies {#module-policy-builtins}

`DIRECT`, `REJECT`, `REJECT-DROP`, `REJECT-NO-DROP`, `REJECT-TINYGIF`, `REJECT-IMG`, `REJECT-DICT`, `REJECT-ARRAY`, `REJECT-200`, `REJECT-VIDEO`. Built-in policies such as the above are not mapped.

## module-language {#module-language}

```{.yaml linenums="1"}
mitm:
  module-language: zh-Hans
```

`module-language` sits under `mitm` and applies to all modules. A string, empty by default. The `LANGUAGE` variable of requirement expressions takes this value; see [Requirement expressions](requirement.md#requirement).

- [`.sgmodule` / `[Rewrite]` / `[rewrite_local]` / `.stoverride`](recognition.md)
- [Comments and #! Keys](meta.md)
- [`#!requirement`](requirement.md)
- [`modules`](merge-order.md)
