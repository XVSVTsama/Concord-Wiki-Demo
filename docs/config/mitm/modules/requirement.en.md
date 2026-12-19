---
description: "Concord MITM modules: the #!requirement expression."
---

# `#!requirement` {#requirement}

```text
#!requirement=SYSTEM == 'iOS' && CORE_VERSION >= 20
```

### Condition holds {#requirement-true}

When the condition holds, the module is kept.

### Condition does not hold {#requirement-false}

When the condition does not hold, the whole module is skipped.

### && {#requirement-op-0}

```text
SYSTEM == 'iOS' && CORE_VERSION >= 20
```

### AND {#requirement-op-1}

```text
SYSTEM == 'iOS' AND CORE_VERSION >= 20
```

### || {#requirement-op-2}

```text
SYSTEM == 'iOS' || SYSTEM == 'macOS'
```

### OR {#requirement-op-3}

```text
SYSTEM == 'iOS' OR SYSTEM == 'macOS'
```

### ! {#requirement-op-4}

```text
!(SYSTEM == 'iOS')
```

### NOT {#requirement-op-5}

```text
NOT (SYSTEM == 'iOS')
```

### () {#requirement-op-6}

```text
(SYSTEM == 'iOS')
```

### = {#requirement-op-7}

```text
SYSTEM = 'iOS'
```

### == {#requirement-op-8}

```text
SYSTEM == 'iOS'
```

### != {#requirement-op-9}

```text
SYSTEM != 'iOS'
```

### &lt;&gt; {#requirement-op-10}

```text
SYSTEM <> 'iOS'
```

### &gt; {#requirement-op-11}

```text
CORE_VERSION > 20
```

### &lt; {#requirement-op-12}

```text
CORE_VERSION < 20
```

### &gt;= {#requirement-op-13}

```text
CORE_VERSION >= 20
```

### =&gt; {#requirement-op-14}

```text
CORE_VERSION => 20
```

### &lt;= {#requirement-op-15}

```text
CORE_VERSION <= 20
```

### =&lt; {#requirement-op-16}

```text
CORE_VERSION =< 20
```

### BEGINSWITH {#requirement-op-17}

```text
LANGUAGE BEGINSWITH 'zh'
```

### CONTAINS {#requirement-op-18}

```text
LANGUAGE CONTAINS 'Hans'
```

### ENDSWITH {#requirement-op-19}

```text
LANGUAGE ENDSWITH 'Hans'
```

### LIKE {#requirement-op-20}

```text
LANGUAGE LIKE 'zh*'
```

`*` and `?` are wildcards.

### MATCHES {#requirement-op-21}

```text
LANGUAGE MATCHES 'zh.*'
```

A regular expression, matching the whole string.

### SYSTEM {#system}

```text
SYSTEM == 'iOS'
```

On these systems it is the corresponding system name: macOS, iOS, tvOS On other systems, equality comparisons against these three system names never hold.

### LANGUAGE {#language}

```text
LANGUAGE == 'zh-Hans'
```

The value of `module-language`

### CORE_VERSION {#core-version}

```text
CORE_VERSION >= 20
```

Takes part in numeric comparisons; the comparison result takes part in deciding whether the module or line is kept

### SYSTEM_VERSION {#system-version}

```text
SYSTEM_VERSION == '17'
```

Equality comparisons against non-empty strings do not hold

### DEVICE_MODEL {#device-model}

```text
DEVICE_MODEL == 'example'
```

`DEVICE_MODEL`: the current value is empty, so comparison with a non-empty string does not hold.

### DEVICE_NAME {#device-name}

```text
DEVICE_NAME == 'example'
```

`DEVICE_NAME`: the current value is empty, so comparison with a non-empty string does not hold.

### Line requirements {#line-requirement}

A line requirement decides whether that line is kept: kept when the condition holds, skipped when it does not.

#### #!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com {#line-requirement-0}

```text
#!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com
```

#### hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS' {#line-requirement-1}

```text
hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS'
```

` //!REQUIREMENT SYSTEM == 'iOS'` is also a form

#### hostname = %APPEND% *.example.com #!IOS-ONLY {#line-requirement-2}

```text
hostname = %APPEND% *.example.com #!IOS-ONLY
hostname = %APPEND% *.example.com #!MACOS-ONLY
hostname = %APPEND% *.example.com #!TVOS-ONLY
```

Kept on iOS only; `#!MACOS-ONLY` and `#!TVOS-ONLY` likewise, and system markers can also start with `//!`
