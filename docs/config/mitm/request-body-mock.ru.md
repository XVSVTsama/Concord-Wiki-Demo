---
description: "Строка перезаписи request-body-mock MITM в Concord: отправка фиксированных данных наверх как тела запроса."
---

# request-body-mock {#request-body-mock}

```text
^https://api\.example\.com/ping data-type=json data="{"ping":1}"
^https://api\.example\.com/upload data=payload.bin
```

## Параметры {#request-body-mock-parameters}

Параметры те же, что у [`map-local`](map-local.md#map-local). Набор параметров не включает `status-code`.

## Первое совпадение {#request-body-mock-first-match}

Выполняется только первая совпавшая строка. Её данные отправляются наверх как тело запроса, в том числе для запросов, у которых тела изначально не было.

## Заголовки запроса, отправляемого наверх {#request-body-mock-upstream-headers}

Заголовки, заданные `header`, заменяют исходные заголовки запроса с тем же именем. Когда `Content-Type` не задан, запрос несёт значение по умолчанию для `data-type`.

### Заголовки, которых больше нет {#request-body-mock-removed-headers}

`Content-Encoding`, `Transfer-Encoding`, `Trailer`. Заголовков выше больше нет. Длина соответствует новому телу.

## Последующие этапы {#request-body-mock-later-stages}

Перезапись тела запроса и скрипты запроса после неё видят заменённое тело.
