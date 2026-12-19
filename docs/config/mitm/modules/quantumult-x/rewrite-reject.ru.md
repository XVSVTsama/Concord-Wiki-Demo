---
description: "Перезапись Quantumult X в MITM Concord: типы reject, reject-200, reject-img, reject-dict и reject-array."
---

# `reject` / `reject-200` / `reject-img` / `reject-dict` / `reject-array`

## `reject` {#reject}

```text
^https://ads\.example\.com/ url reject
```

### Параметры {#reject-params}

Без параметров, тип обязателен; то же для `reject-200`, `reject-img`, `reject-dict` и `reject-array`.

### `mitm.url-rewrite` {#reject-target}

Попадает в `mitm.url-rewrite`.

### Ответ {#reject-response}

При совпадении отвечает напрямую пустым ответом 404; не идёт вверх по цепочке.

### Поздние стадии {#reject-later}

Map Local и поздние стадии не выполняются.

### Первое совпадение {#reject-first}

## `reject-200` {#reject-200}

```text
^https://ads\.example\.com/ url reject-200
```

### Параметры {#reject-200-params}

### `mitm.url-rewrite` {#reject-200-target}

### Ответ {#reject-200-response}

При совпадении отвечает напрямую пустым ответом 200 и не идёт вверх по цепочке; в остальном — как `reject`.

## `reject-img` {#reject-img}

```text
^https://ads\.example\.com/banner url reject-img
```

### Параметры {#reject-img-params}

### `mitm.url-rewrite` {#reject-img-target}

### Ответ {#reject-img-response}

При совпадении отвечает 200 с GIF 1×1, `Content-Type: image/gif`; не идёт вверх по цепочке; в остальном — как `reject`.

## `reject-dict` {#reject-dict}

```text
^https://ads\.example\.com/ url reject-dict
```

### Параметры {#reject-dict-params}

### `mitm.url-rewrite` {#reject-dict-target}

### Ответ {#reject-dict-response}

При совпадении отвечает 200 с `{}`, `Content-Type: application/json`; не идёт вверх по цепочке; в остальном — как `reject`.

## `reject-array` {#reject-array}

```text
^https://ads\.example\.com/list url reject-array
```

### Параметры {#reject-array-params}

### `mitm.url-rewrite` {#reject-array-target}

### Ответ {#reject-array-response}

При совпадении отвечает 200 с `[]`, `Content-Type: application/json`; не идёт вверх по цепочке; в остальном — как `reject`.
