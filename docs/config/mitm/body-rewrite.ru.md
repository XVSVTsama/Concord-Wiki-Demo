---
description: "Строка перезаписи body-rewrite MITM в Concord: замена по регулярным выражениям и jq в телах запроса и ответа."
---

# body-rewrite {#body-rewrite}

```text
http-response-jq ^https://api\.example\.com/user .vip = true | .level = 9
```

## Префикс направления {#body-rewrite-direction}

Префикс направления обязателен.

## Порядок выполнения {#body-rewrite-order}

Все совпавшие строки выполняются в порядке списка. Последующие строки видят тело таким, каким его изменили предыдущие.

## Сжатые тела {#body-rewrite-compressed}

Сжатые тела участвуют в проверке совпадения и перезаписи как декодированный текст. Переписанное тело — текст UTF-8 без `Content-Encoding`.

## `http-request` / `http-response` {#正则形式}

```text
http-response ^https://api\.example\.com/ "vip":false "vip":true "level":0 "level":9
http-request ^https://api\.example\.com/login "password":"[^"]*" "password":""
```

### Пары {#body-regex-pairs}

Шаблоны тела и замены идут парами, пар может быть несколько. Пары выполняются по порядку, и последующая пара видит результат предыдущей.

### ^ и $ {#body-regex-line-anchors}

`^` и `$` совпадают с началом и концом каждой строки.

### . и (?s) {#body-regex-dot}

`.` не пересекает строки. `(?s)` заставляет её пересекать строки.

### Все совпадения {#body-regex-all-matches}

Все совпадения в теле заменяются. Замены могут ссылаться на группы захвата.

### Шаблоны и замены с пробелами {#body-regex-quoting}

```text
http-response ^https://api\.example\.com/ "vip": false "vip": true
```

## `http-request-jq` / `http-response-jq` {#jq-形式}

```text
http-request-jq ^https://api\.example\.com/track del(.device_id)
http-response-jq ^https://api\.example\.com/user .vip = true | .level = 9
```

### Выражение берёт остаток строки {#body-jq-expression}

Выражение jq берёт весь оставшийся текст до конца строки и может содержать пробелы и кавычки. Когда оно целиком заключено в пару кавычек, кавычки снимаются.

### Одно значение JSON {#body-jq-single-value}

Тело — одно значение JSON. Первое значение, которое даёт выражение, становится новым телом.

### empty {#body-jq-empty}

```text
http-response-jq ^https://api\.example\.com/ empty
```

Когда выражение не даёт вывода, как `empty`, тело остаётся прежним.

### Глубина вложенности и предел времени {#body-jq-limits}

Вложенность JSON тела ограничена 128 уровнями. Весь этап имеет предел времени 5 секунд.
