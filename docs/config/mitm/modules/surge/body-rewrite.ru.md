# Перезапись тела {#body-rewrite-page}

## `[Body Rewrite]` {#body-rewrite}

```text
[Body Rewrite]
http-response-jq ^https://api\.example\.com/ .data |= map(select(.ad != true))
http-request ^https://api\.example\.com/login "password":"[^"]*" "password":""
```

Префикс направления обязателен, форма — регулярное выражение или jq; строки попадают в `mitm.body-rewrite` конфигурации после её собственных строк (модули по порядку модулей, строки по порядку строк, при пропуске раздела список не меняется), и все совпавшие строки выполняются по порядку, поздние видя тело, изменённое ранними.
