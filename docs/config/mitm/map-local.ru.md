---
description: "Строка перезаписи map-local MITM в Concord: ответ фиксированными данными на совпадающий URL без отправки запроса наверх."
---

# map-local {#map-local}

```text
^https://api\.example\.com/config data-type=json data="{"maintenance":false}" status-code=200
^https://api\.example\.com/config request-head "(?i)^X-App-Version: 2\." data-type=json data="{"maintenance":false}" status-code=200 header="X-Source: local"
```

Выполняется только первая совпавшая строка, запрос наверх не отправляется.

Параметры могут идти в любом порядке, имена параметров нечувствительны к регистру.

## Один параметр несколько раз {#map-local-duplicate-parameter}

Если один и тот же параметр появляется несколько раз, действует последний из них.

## data-type {#data-type}

```text
^https://api\.example\.com/config data-type=json data="{"maintenance":false}"
```

`text`, `json`, `base64`, `tiny-gif`, `file`, признаётся только нижний регистр; по умолчанию `file`

### text {#data-type-text}

```text
^https://api\.example\.com/notice data-type=text data="hello world"
```

Для `text` текстовое тело отвечает как написано. `Content-Type` по умолчанию: `text/plain; charset=utf-8`.

### json {#data-type-json}

```text
^https://api\.example\.com/config data-type=json data="{"maintenance":false}"
```

Для `json` текстовое тело отвечает как написано. `Content-Type` по умолчанию: `application/json`.

### base64 {#data-type-base64}

```text
^https://api\.example\.com/blob data-type=base64 data=aGVsbG8=
```

Тело в кодировке base64, перед ответом декодируется. `Content-Type` по умолчанию: `application/octet-stream`.

### tiny-gif {#data-type-tiny-gif}

```text
^https://ads\.example\.com/banner data-type=tiny-gif
```

`data` не влияет на ответ, всегда отвечает GIF 1×1. `Content-Type` по умолчанию: `image/gif`.

### file {#data-type-file}

```text
^https://cdn\.example\.com/app\.js data=app.js
```

Имя файла в каталоге ресурсов (`mitm/resources/` под домашним каталогом).

`Content-Type` по умолчанию зависит от расширения, при других расширениях — `application/octet-stream`.

`Content-Type` по умолчанию, определяемый по расширению для `file`, покрывает эти расширения: `avif`, `css`, `gif`, `htm`, `html`, `jpeg`, `jpg`, `js`, `mjs`, `json`, `pdf`, `png`, `svg`, `wasm`, `webp`, `xml`, `txt`

## data {#data}

Данные тела, смысл зависит от `data-type`. При `tiny-gif` этот параметр не влияет на ответ и может опускаться; в остальных случаях по умолчанию пусто

## status-code {#status-code}

Целое число от 200 до 999, по умолчанию 200

## header {#map-local-header}

```text
^https://api\.example\.com/notice data-type=text data="hello world" header="X-Source: local|Cache-Control: no-store"
^https://api\.example\.com/notice data-type=text data=hello header=<base64>
```

Заголовки ответа. Если `Content-Type` не задан, используется значение по умолчанию для `data-type`. Когда значение содержит `:`, каждая часть, разделённая `|`, становится одним заголовком ответа. Когда значение не содержит `:`, каждая строка результата декодирования base64 становится одним заголовком ответа. Одно имя заголовка может появляться несколько раз, и все они сохраняются в ответе.
