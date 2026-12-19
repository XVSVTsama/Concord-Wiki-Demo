# Правила {#rule-remote-rule}

Правила Loon выбирают политику запроса. Имя политики может быть `DIRECT`, семейством `REJECT` или произвольным именем; при пропуске по умолчанию используется `DIRECT`, именованная политика сопоставляется через `module-policy`, при отсутствии сопоставления — одноимённому исходящему подключению. Правила плагина стоят перед собственными правилами конфигурации и сопоставляются по порядку; для доменной цели сначала проверяются доменные правила, а при отсутствии совпадения адрес разрешается через DNS и проверяются IP-правила.

### DOMAIN-SUFFIX,example.com,no-resolve {#payload-form}

```text
DOMAIN-SUFFIX,example.com,no-resolve
DOMAIN-SUFFIX,example.com
```

В третьем сегменте записан параметр или он оставлен пустым.

### https://cdn.test/rules.txt,Proxy {#url-form}

```text
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
```

Ссылается на удалённый набор правил; `tag` в той же строке не действует.

### DIRECT {#direct}

```text
DOMAIN-SUFFIX,example.com
https://cdn.test/rules.txt
```

При пропущенной политике политика — `DIRECT`.

### update-interval {#update-interval}

```text
https://cdn.test/rules.txt,Proxy,update-interval=86400
https://cdn.test/rules.txt,Proxy,update-interval=-1
https://cdn.test/rules.txt,Proxy,no-resolve
```

`update-interval` — интервал обновления в секундах; отрицательное значение означает отсутствие обновления, а при пропуске — значение хоста по умолчанию. `no-resolve` в той же строке означает, что совпадение не вызывает разрешение DNS.
