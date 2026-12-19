---
description: "Concord MITM 模块：#!requirement 表达式。"
---

# `#!requirement` {#requirement}

```text
#!requirement=SYSTEM == 'iOS' && CORE_VERSION >= 20
```

### 条件成立 {#requirement-true}

条件成立时模块保留。

### 条件不成立 {#requirement-false}

条件不成立时，整个模块被跳过。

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

`*`、`?` 为通配。

### MATCHES {#requirement-op-21}

```text
LANGUAGE MATCHES 'zh.*'
```

正则，整串匹配。

### SYSTEM {#system}

```text
SYSTEM == 'iOS'
```

在以下系统上为相应系统名：macOS、iOS、tvOS其他系统上与这三个系统名的相等比较均不成立。

### LANGUAGE {#language}

```text
LANGUAGE == 'zh-Hans'
```

`module-language` 的值

### CORE_VERSION {#core-version}

```text
CORE_VERSION >= 20
```

参与数值比较，比较结果参与决定模块或行是否保留

### SYSTEM_VERSION {#system-version}

```text
SYSTEM_VERSION == '17'
```

与非空字符串的相等比较均不成立

### DEVICE_MODEL {#device-model}

```text
DEVICE_MODEL == 'example'
```

`DEVICE_MODEL`：当前值为空，因此与非空字符串的比较不成立。

### DEVICE_NAME {#device-name}

```text
DEVICE_NAME == 'example'
```

`DEVICE_NAME`：当前值为空，因此与非空字符串的比较不成立。

### 单行需求 {#line-requirement}

单行需求决定该行是否保留：条件成立时保留，条件不成立时跳过。

#### #!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com {#line-requirement-0}

```text
#!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com
```

#### hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS' {#line-requirement-1}

```text
hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS'
```

也可写 ` //!REQUIREMENT SYSTEM == 'iOS'`

#### hostname = %APPEND% *.example.com #!IOS-ONLY {#line-requirement-2}

```text
hostname = %APPEND% *.example.com #!IOS-ONLY
hostname = %APPEND% *.example.com #!MACOS-ONLY
hostname = %APPEND% *.example.com #!TVOS-ONLY
```

只在 iOS 保留；`#!MACOS-ONLY`、`#!TVOS-ONLY` 同理，系统标记也可写 `//!` 开头
