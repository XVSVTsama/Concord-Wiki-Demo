# Скрипты (новый синтаксис) {#script-new}

```text
request if <условие> then script("<путь>"[, <аргумент>]) [with <параметры…>]
response if <условие> then script("<путь>"[, <аргумент>]) [with <параметры…>]
cron "<выражение>" then script("<путь>"[, <аргумент>]) [with <параметры…>]
generic then script("<путь>"[, <аргумент>]) [with <параметры…>]
network-changed then script("<путь>"[, <аргумент>]) [with <параметры…>]
```

Новый Script объединяет формат конфигурации Request, Response, Cron, Network Changed и Generic; он разбирается только при чтении файлов модулей, а верхняя секция конфигурации `mitm.script` по-прежнему разбирается по синтаксису строк конфигурационных скриптов. Скрипт плагина также может обращаться к `[Argument]` текущего плагина. JavaScript API скриптов не меняются из-за синтаксиса конфигурации.

Первый аргумент `script(...)` — непустой фиксированный путь скрипта: ключ вложения в `attachments` модуля или удалённый URL; переменные и шаблоны не допускаются. Второй аргумент можно опустить либо указать строку, необработанную строку в обратных кавычках или объект параметров плагина; он передаётся как `$argument` скрипта, строка или объект. В каждом правиле допускается только один `script(...)`, конвейер Action через `|` из Rewrite не поддерживается. Условия записываются как в [перезаписи, новый синтаксис](rewrite-new.md), но URL-регулярное выражение Script не поддерживает именованные захваты `as`.

### request {#request}

```text
request if ${url} ~= /^https:\/\/api\.example\.com\// then script("clean.js")
request if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

Объекты условия — URL, метод запроса, заголовки запроса и аргументы.

### response {#response}

```text
response if ${url} ~= /^https:\/\/api\.example\.com\// && ${response.status} == 200 then script("clean.js")
response if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

Объекты условия также включают статус ответа и заголовки ответа помимо URL, метода запроса, заголовков запроса и аргументов; условие содержит проверку URL.

### cron {#cron}

```text
cron "0 9 * * *" then script("daily.js")
cron ${schedule} then script("daily.js")
```

Запускает скрипт по расписанию по выражению cron.

### generic {#generic}

```text
generic then script("tool.js")
```

Запускается вручную из интерфейса, а не автоматически по условию или времени.

### network-changed {#network-changed}

```text
network-changed then script("on-network.js")
```

`network-changed` запускает скрипт при изменении сети.

### script {#script}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
```

### "daily.js" {#script-path}

```text
cron "0 9 * * *" then script("daily.js")
```

Содержимое пути скрипта используется буквально.

### {${host}, ${enabled}} {#script-argument}

```text
cron "0 9 * * *" then script("daily.js", {${host}, ${enabled}})
generic then script("tool.js", "arg")
cron "0 9 * * *" then script("daily.js")
```

Объявленные аргументы соответствуют по имени и сохраняют тип, а аргумент без значения — `null`; при пропущенном аргументе `$argument` не появляется. Строковый аргумент и объект параметров плагина взаимоисключающи.

### enable {#enable}

```text
cron "0 9 * * *" then script("daily.js") with enable=${enabled}, tag="Daily"
cron "0 9 * * *" then script("daily.js") with tag="Daily", enable=${enabled}
```

`enable` принимает `true`/`false` или аргумент-переключатель `${имя}`, по умолчанию `true`, а при ложном значении строка не включена и скрипт не входит в список скриптов; аргумент-переключатель без значения считается `true`, а порядок относительно остальных параметров не ограничен.

### debug {#debug}

```text
generic then script("tool.js") with debug=true
```

`debug` принимает `true`/`false` или аргумент-переключатель `${имя}`, по умолчанию `false`, а аргумент-переключатель без значения считается `false`; в Concord это значение не действует.

### tag {#tag}

```text
cron "0 9 * * *" then script("daily.js") with tag="Daily"
```

`tag` — имя скрипта, его содержимое используется буквально, а при пропуске имя — часть имени файла из пути скрипта.

### img_url {#img-url}

```text
generic then script("tool.js") with img_url="icon.png"
```

Содержимое `img_url` читается буквально, а при пропуске его нет; в Concord это значение не действует.

### timeout {#timeout}

```text
request if ${url} ~= /api/ then script("clean.js") with timeout=10
cron "0 9 * * *" then script("daily.js") with timeout=300
```

`timeout` — время ожидания в секундах, положительное число либо числовой аргумент или аргумент числовой строки `${имя}`; значение по умолчанию следует триггеру — 20 секунд для скриптов HTTP (`request`, `response`) и 300 секунд для скриптов-задач (`cron`, `generic`, `network-changed`), а аргумент без значения сохраняет значение по умолчанию.

### requires_body {#requires-body}

```text
response if ${url} ~= /api/ then script("clean.js") with requires_body=true
```

`requires_body` принимает `true`/`false`, по умолчанию `false`, и предназначен для скриптов HTTP; `true` означает, что скрипту нужно тело, и тело передаётся скрипту вместе с запросом или ответом.

### binary_body_mode {#binary-body-mode}

```text
response if ${url} ~= /api/ then script("clean.js") with requires_body=true, binary_body_mode=true
```

`binary_body_mode` принимает `true`/`false`, по умолчанию `false`, и предназначен для скриптов HTTP; `true` означает, что тело передаётся в двоичной форме, а при записи вместе с `requires_body` тело передаётся скрипту в двоичной форме.

### Устаревшие строки скриптов

Устаревшие строки скриптов — как устаревшие строки Loon в разделе [Скрипты](../../script.md).

### argument=[{host},{enabled}] {#legacy-argument-array}

```text
argument=[{host},{enabled}]
```

### argument={host,enabled} {#legacy-argument-object}

```text
argument={host,enabled}
```

Аргументы соответствуют по имени и сохраняют тип, а аргумент без значения — `null`.

## Сопоставление и выполнение {#matching}

Для скриптов Request и Response выбирается не более одного правила — первое по порядку конфигурации, условие которого полностью совпало; Cron, Network Changed и Generic не используют правило первого совпадения HTTP-скриптов. Response Script должен содержать проверку URL регулярным выражением как обязательное условие и не может использовать именованные захваты `as`.

Условия HTTP поддерживают `==` (точное сравнение с совпадающим типом), `~=` (поиск регулярным выражением), `&&`, `||` и скобки, приоритет: сравнение > `&&` > `||`. Доступны `${url}`, `${request.method}`, `${request.header['name']}`, `${response.status}`, `${response.header['name']}` и аргументы плагина; на стадии запроса нельзя читать переменные ответа, поиск заголовков нечувствителен к регистру, отсутствующий заголовок — `null`, существующий пустой заголовок — `""`.

Условия не могут читать тело Request или Response; для чтения тела используйте `requires_body`, а затем обрабатывайте `$request.body` или `$response.body` в JavaScript.

## Устаревший синтаксис {#legacy}

Устаревшие строки Script по-прежнему поддерживаются; новые или сохранённые конфигурации используют новый формат. Типичное преобразование:

```text
# Устаревший
http-request ^https?:\/\/api\.example\.com script-path=request.js,requires-body=true,timeout=20,tag=Request
# Новый
request if ${url} ~= /^https?:\/\/api\.example\.com/i then script("request.js") with tag="Request", timeout=20, requires_body=true
```
