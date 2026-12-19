# Локальное сопоставление файлов {#map-local}

`[Map Local]` при совпадении URL сразу создаёт HTTP-ответ и не отправляет запрос выше по цепочке.

```text
[Map Local]
^http://surgetest\.com/json data-type=text data="{}" status-code=500
^http://surgetest\.com/gif data-type=tiny-gif
^http://surgetest\.com/file data-type=file data="data/map-local.json" header="a:b|foo:bar"
^http://surgetest\.com/base64 data="dGVzdA==" data-type=base64
```

Первый параметр каждой строки — регулярное выражение полного URL, далее идут параметры через пробел. Применяется только к запросам HTTP-движка; для HTTPS сначала нужен MITM соответствующего хоста.

## Параметры {#parameters}

| Параметр | Описание |
| --- | --- |
| `data-type` | `file` (по умолчанию), `text`, `json`, `tiny-gif` или `base64` |
| `data` | Путь к файлу/URL, текст или данные Base64; для `tiny-gif` игнорируется |
| `header` | Заголовки ответа; несколько пар `поле:значение` разделяются `|` |
| `status-code` | Код ответа, по умолчанию 200, диапазон 200–999 |

`data-type=json` отвечает как текст JSON (`Content-Type: application/json`). Для `file` значение `data` в виде URL скачивается и кешируется, остальные значения должны быть ключами вложений модуля `attachments`; если вложения нет, строка игнорируется. `update-interval` не читается и ни на что не влияет. Если `header` не задан, `Content-Type` выводится из типа данных или расширения файла.
