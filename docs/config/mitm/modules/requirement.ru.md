---
description: "Модули MITM в Concord: выражение #!requirement."
---

# `#!requirement` {#requirement}

```text
#!requirement=SYSTEM == 'iOS' && CORE_VERSION >= 20
```

### Условие выполняется {#requirement-true}

Когда условие выполняется, модуль сохраняется.

### Условие не выполняется {#requirement-false}

Когда условие не выполняется, весь модуль пропускается.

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

`*` и `?` — подстановочные знаки.

### MATCHES {#requirement-op-21}

```text
LANGUAGE MATCHES 'zh.*'
```

Регулярное выражение, совпадение всей строки.

### SYSTEM {#system}

```text
SYSTEM == 'iOS'
```

В этих системах это соответствующее имя системы: macOS, iOS, tvOS В других системах сравнения на равенство с этими тремя именами систем никогда не выполняются.

### LANGUAGE {#language}

```text
LANGUAGE == 'zh-Hans'
```

Значение `module-language`

### CORE_VERSION {#core-version}

```text
CORE_VERSION >= 20
```

Участвует в числовых сравнениях; результат сравнения участвует в решении, сохраняется ли модуль или строка

### SYSTEM_VERSION {#system-version}

```text
SYSTEM_VERSION == '17'
```

Сравнения на равенство с непустыми строками не выполняются

### DEVICE_MODEL {#device-model}

```text
DEVICE_MODEL == 'example'
```

`DEVICE_MODEL`: текущее значение пусто, поэтому сравнение с непустой строкой не выполняется.

### DEVICE_NAME {#device-name}

```text
DEVICE_NAME == 'example'
```

`DEVICE_NAME`: текущее значение пусто, поэтому сравнение с непустой строкой не выполняется.

### Требования строки {#line-requirement}

Требование строки решает, сохраняется ли эта строка: сохраняется, когда условие выполняется, и пропускается, когда не выполняется.

#### #!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com {#line-requirement-0}

```text
#!REQUIREMENT SYSTEM == 'iOS' hostname = %APPEND% *.example.com
```

#### hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS' {#line-requirement-1}

```text
hostname = %APPEND% *.example.com #!REQUIREMENT SYSTEM == 'iOS'
```

` //!REQUIREMENT SYSTEM == 'iOS'` — также форма

#### hostname = %APPEND% *.example.com #!IOS-ONLY {#line-requirement-2}

```text
hostname = %APPEND% *.example.com #!IOS-ONLY
hostname = %APPEND% *.example.com #!MACOS-ONLY
hostname = %APPEND% *.example.com #!TVOS-ONLY
```

Сохраняется только на iOS; `#!MACOS-ONLY` и `#!TVOS-ONLY` аналогично, а системные маркеры могут также начинаться с `//!`
