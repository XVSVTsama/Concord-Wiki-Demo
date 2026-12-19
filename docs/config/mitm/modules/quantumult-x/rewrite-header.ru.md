---
description: "Перезапись Quantumult X в MITM Concord: типы request-header и response-header."
---

# `request-header` / `response-header`

## `request-header` {#request-header}

```text
^https://api\.example\.com/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: MyApp$2
```

### Пробелы {#request-header-spaces}

Оба могут содержать пробелы; выражение — текст перед первым разделителем `request-header `.

### Если опущено {#request-header-omitted}

Выражение обязательно; замена может быть пустой, и тогда совпавший текст удаляется.

### Направление запроса `mitm.header-rewrite` {#request-header-target}

Попадает в направление запроса `mitm.header-rewrite`; выполняется на стадии перезаписи заголовков запроса, до перезаписи URL.

### Область замены {#request-header-scope}

Выражение делает замену по всему тексту заголовков запроса, строка запроса и все заголовки; заменяются все совпадения, а замена может ссылаться на группы захвата.

### Что может меняться {#request-header-changes}

Так могут меняться метод, путь и заголовки; целевой хост остаётся исходным.

### Порядок выполнения {#request-header-order}

## `response-header` {#response-header}

```text
^https://api\.example\.com/ url response-header X-Ad: .+\r\n response-header X-Ad: none\r\n
```

### Пробелы {#response-header-spaces}

### Если опущено {#response-header-omitted}

### Направление ответа `mitm.header-rewrite` {#response-header-target}

Попадает в направление ответа `mitm.header-rewrite`; выполняется на стадии перезаписи заголовков ответа, до перезаписи тела ответа; выражение и замена могут содержать пробелы, замена может быть пустой.

### Область замены {#response-header-scope}

Выражение делает замену по всему тексту заголовков ответа, строка статуса и все заголовки; заменяются все совпадения, а замена может ссылаться на группы захвата.

### Что может меняться {#response-header-changes}

Так могут меняться код статуса и заголовки.

### Порядок выполнения {#response-header-order}
