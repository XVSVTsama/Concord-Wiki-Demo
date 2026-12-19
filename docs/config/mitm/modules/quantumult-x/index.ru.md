---
description: "Фрагменты Quantumult X MITM в Concord: разделы и голые строки, ключи MITM, правила фильтрации, формы строк перезаписи и задач."
---

# Фрагменты Quantumult X {#quantumult-x}

### Ключ MITM {#form-mitm-key}

```text
hostname = *.example.com
```

### Перезапись {#form-rewrite}

```text
^https://ads\.example\.com/ url reject-dict
```

### Правило фильтрации {#form-filter}

```text
host-suffix, ads.example.com, reject
```

### Задача {#form-task}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### Форма строки и имя раздела {#form-and-section}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

## Разделы и голые строки {#sections}

```text
[rewrite_local]
[filter_local]
[task_local]
[mitm]
```

[Разделы и голые строки](sections.md)

## `[rewrite_local]` {#rewrite-local}

[`[rewrite_local]`](rewrite-local.md)

## `[filter_local]` {#filter-local}

[`[filter_local]`](filter-local.md)

## `[task_local]` {#task-local}

[`[task_local]`](task-local.md)

## Раздел MitM {#mitm-section}

[Раздел MitM](mitm-section.md)

## Ключи MitM {#mitm-keys}

Голые строки и раздел `[mitm]` принимают: `hostname`, `skip_validating_cert`, `skip_src_ip`; только раздел `[mitm]` принимает: `hostname-disabled`, `h2`, `skip-server-cert-verify`, `client-source-address`.

[Ключи MitM](mitm.md)

## Правила filter {#filter}

[Правила filter](filter.md)

## Перезаписи rewrite {#rewrite}

[Перезаписи rewrite](rewrite.md)

## Задачи task {#task}

[Задачи task](task.md)
