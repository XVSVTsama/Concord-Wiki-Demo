---
description: "Параметры скриптов MITM в Concord: requires-body, binary-body-mode, full-header-mode и max-size."
---

# Параметры выполнения

## requires-body {#requires-body}

Как HTTP-скрипты читают тело, по умолчанию `false`.

#### true {#requires-body-true}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,script-path=clean.js
```

Выполняется после полного чтения тела. Тело находится в `$request.body` или `$response.body`.

##### Content-Encoding {#requires-body-encoding}

Когда тело несёт `Content-Encoding`, скрипт читает декодированное тело. Когда скрипт не меняет тело, исходное кодирование отправляется как есть.

#### false {#requires-body-false}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,requires-body=false,script-path=clean.js
```

Выполняется, как только приходят заголовки. `$request.body` и `$response.body` не появляются.

### Написания значения {#requires-body-spellings}

`true`, `1`, `yes`, `false`, `0`, `no`. Написания выше нечувствительны к регистру, а пустое значение — `false`. `binary-body-mode` и `full-header-mode` работают так же.

### Пустое тело {#requires-body-empty}

Когда тело пусто, свойство `body` не появляется даже при `true`.

## binary-body-mode {#binary-body-mode}

Форма `body` в HTTP-скриптах, по умолчанию `false`. Вместе с `requires-body=true` `body` принимает формы ниже.

#### false {#binary-body-mode-false}

```text
raw = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,binary-body-mode=false,script-path=raw.js
```

`body` — строка.

#### true {#binary-body-mode-true}

```text
raw = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,binary-body-mode=true,script-path=raw.js
```

`body` — `Uint8Array`, можно читать напрямую. Возвращаемое тело также может быть `ArrayBuffer` или его представлением.

### Строки модулей Quantumult X {#binary-body-mode-quantumult-x}

В строках модулей Quantumult X `body` — строка, а при не-UTF-8 — байты. Есть также `bodyBytes` (`ArrayBuffer`).

## full-header-mode {#full-header-mode}

Форма `headers` в HTTP-скриптах, по умолчанию `false`.

#### false {#full-header-mode-false}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,full-header-mode=false,script-path=clean.js
```

`headers` — объект с ключами из канонических имён заголовков, повторяющиеся значения соединяются через `, `. Чтение и запись по имени нечувствительны к регистру.

#### true {#full-header-mode-true}

```text
clean = type=http-response,pattern=^https://api\.example\.com/,full-header-mode=true,script-path=clean.js
```

`headers` — массив записей `{field, value}`, отсортированный по имени. Повторяющиеся значения занимают по одной записи.

### headers, возвращаемые $done {#full-header-mode-done}

В обеих формах `headers`, возвращаемые `$done`, можно писать объектом или массивом записей.

### trailers {#full-header-mode-trailers}

`trailers` ответа принимают ту же форму. Они появляются, когда полное тело было прочитано и они существуют.

## max-size {#max-size}

Верхний предел тела, которое может прочитать скрипт, в байтах, значение по умолчанию — `limits.max-body-size`. Для типов HTTP, действует при `requires-body=true`.

#### 0 {#max-size-0}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=0,script-path=big.js
```

Не записано или записано `0`: предел — `limits.max-body-size`.

#### max-size=1048576 {#max-size-positive}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=1048576,script-path=big.js
```

Записано положительное число: пределом служит это значение, но не больше `limits.body-buffer`.

#### -1 {#max-size-minus-1}

```text
big = type=http-response,pattern=^https://api\.example\.com/,requires-body=true,max-size=-1,script-path=big.js
```

Записано `-1`: берётся весь `limits.body-buffer`.

Возвращаемое через `$done` тело, отправляемое с сообщением (включая прямой ответ), перед отправкой учитывается в `limits.body-buffer`; при нехватке места этот запуск считается неуспешным, сообщение отправляется как есть, а запрос, на который скрипт запроса собирался ответить напрямую, вместо этого отправляется вверх по цепочке.
