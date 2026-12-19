---
description: "API времени выполнения скриптов MITM в Concord: $request, $response, $done и глобальные объекты."
---

# API времени выполнения {#runtime}

Глобальные переменные, установленные в одном запуске, не появляются в следующем запуске.

## $done {#runtime-done}

`$done(...)` даёт результат и завершает запуск.

## return {#runtime-return}

`return` можно писать на верхнем уровне скрипта.

- [Объекты запроса и ответа](runtime-request-response.md)
- [$done](runtime-done.md)
- [Глобальные объекты](runtime-globals.md)
- [Объекты совместимости Quantumult X](runtime-quantumult-x.md)
