---
description: "Строка перезаписи url-rewrite MITM в Concord: замена URL, перенаправления и действия отклонения."
---

# url-rewrite {#url-rewrite}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
^https://ads\.example\.com/ reject-img
^https://ads\.example\.com/ reject-dict
^https://tracker\.example\.com/ _ reject
^https://tracker\.example\.com/ reject _
^https://api\.example\.com/config url reject-dict
^https://api\.example\.com/ "(?i)^User-Agent: .*OldApp" url-and-header reject-200
```

Выполняется только первая совпавшая строка. Имена действий признаются только в нижнем регистре. Действие по умолчанию `header`, переписать URL и продолжать отправку `_` — заполнитель на месте URL замены, эффект тот же. Выполняется, когда совпадают и URL, и текст заголовков запроса

## Область замены {#url-rewrite-replacement-scope}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ header
```

URL замены заменяет только совпавшую часть, несовпавший текст до и после сохраняется. Могут использоваться ссылки на группы захвата.

## `header` / `302` / `307` {#url-rewrite-with-replacement}

`header`, `302`, `307` URL замены обязателен и не равен `_`.

## `reject` / `reject-200` / `reject-img` / `reject-tinygif` / `reject-dict` / `reject-array` {#url-rewrite-reject-actions}

Эти действия не несут URL замены.

## После header {#after-header-action}

После перезаписи `header` совпадение Map Local проверяется по новому URL. `url-rewrite` повторно не выполняется.

## После отклонения или перенаправления {#after-reject-or-redirect}

Отклонения и перенаправления отвечают напрямую. Map Local и последующие этапы больше не выполняются.

## header {#header}

```text
^https://old\.example\.com/(.*)$ https://new.example.com/$1 header
```

Переписать URL запроса и продолжать отправку, не уведомляя клиента

## 302 {#302}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 302
```

Ответить 302, `Location` — URL замены, тело пустое

## 307 {#307}

```text
^https://api\.example\.com/v1/ https://api.example.com/v2/ 307
```

Ответить 307, в остальном как `302`

## reject {#reject}

```text
^https://tracker\.example\.com/ _ reject
```

Ответить пустым ответом 404, наверх не отправлять

## reject-200 {#reject-200}

```text
^https://api\.example\.com/ _ reject-200
```

Ответить пустым ответом 200

## reject-img {#reject-img}

```text
^https://ads\.example\.com/banner reject-img
```

Для `reject-img` ответить 200 с GIF 1×1, `Content-Type: image/gif`

## reject-tinygif {#reject-tinygif}

```text
^https://ads\.example\.com/banner reject-tinygif
```

Для `reject-tinygif` ответить 200 с GIF 1×1, `Content-Type: image/gif`

## reject-dict {#reject-dict}

```text
^https://ads\.example\.com/ reject-dict
```

Ответить 200 с `{}`, `Content-Type: application/json`

## reject-array {#reject-array}

```text
^https://ads\.example\.com/list reject-array
```

Ответить 200 с `[]`, `Content-Type: application/json`
