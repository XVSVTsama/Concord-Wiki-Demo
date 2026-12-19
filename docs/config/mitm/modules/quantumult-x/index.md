---
description: "Concord MITM Quantumult X 片段：段与裸行、MITM 键、过滤规则、重写与任务行形。"
---

# Quantumult X 片段 {#quantumult-x}

### MITM 键 {#form-mitm-key}

```text
hostname = *.example.com
```

### 重写 {#form-rewrite}

```text
^https://ads\.example\.com/ url reject-dict
```

### 过滤规则 {#form-filter}

```text
host-suffix, ads.example.com, reject
```

### 任务 {#form-task}

```text
0 9 * * * https://cdn.test/daily.js, tag=Daily
```

### 行形与段名 {#form-and-section}

```text
[rewrite_local]
host-suffix, ads.example.com, reject
```

## 段与裸行 {#sections}

```text
[rewrite_local]
[filter_local]
[task_local]
[mitm]
```

[段与裸行](sections.md)

## `[rewrite_local]` {#rewrite-local}

[`[rewrite_local]`](rewrite-local.md)

## `[filter_local]` {#filter-local}

[`[filter_local]`](filter-local.md)

## `[task_local]` {#task-local}

[`[task_local]`](task-local.md)

## MitM 段 {#mitm-section}

[MitM 段](mitm-section.md)

## MitM 解密键 {#mitm-keys}

裸行或 `[mitm]` 段均可写：`hostname`、`skip_validating_cert`、`skip_src_ip`；仅 `[mitm]` 段可写：`hostname-disabled`、`h2`、`skip-server-cert-verify`、`client-source-address`。

[MitM 解密键](mitm.md)

## filter 过滤规则 {#filter}

[filter 过滤规则](filter.md)

## rewrite 重写 {#rewrite}

[rewrite 重写](rewrite.md)

## task 任务 {#task}

[task 任务](task.md)
