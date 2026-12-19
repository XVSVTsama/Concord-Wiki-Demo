---
description: "Перезапись Quantumult X в MITM Concord: тип echo-response."
---

# `echo-response` {#echo-response}

```text
^https://api\.example\.com/ping url echo-response text/plain\r\nX-From: snippet echo-response ping.txt
```

### Первый сегмент заголовков {#echo-response-first}

Первый сегмент заголовков — Content-Type.

### Следующие сегменты заголовков {#echo-response-rest}

Каждый следующий сегмент, отделённый буквальным `\r\n`, — `<имя>: <значение>`; имя может встречаться в нескольких сегментах, все сохраняются в ответе.

### Файл {#echo-response-file}

Файл — относительный путь (вложение модуля) или URL.

### Если опущено {#echo-response-omitted}

Сегмент Content-Type и файл обязательны; остальные заголовки ответа могут отсутствовать.

### `mitm.map-local` {#echo-response-target}

Попадает в `mitm.map-local`.

### Ответ {#echo-response-response}

При совпадении отвечает напрямую этим файлом как телом, статус 200; запрос не идёт вверх по цепочке.

### `Content-Type` {#echo-response-content-type}

### Первое совпадение {#echo-response-first-match}
