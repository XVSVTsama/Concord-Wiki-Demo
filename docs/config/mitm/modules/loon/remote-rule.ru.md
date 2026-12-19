# Удалённые наборы правил {#remote-rule}

Политика правил плагина Loon может быть `DIRECT`, семейством `REJECT` или произвольным именем; при пропуске по умолчанию используется `DIRECT`, именованная политика сопоставляется через `module-policy`, а при отсутствии сопоставления — одноимённому исходящему подключению. Параметры URL набора правил ниже — формат ввода, принимаемый модулем Concord.

### URL {#url}

```text
https://cdn.test/rules.txt,Proxy,tag=Пример
```

URL — адрес набора правил, обязателен.

### policy {#policy}

```text
https://cdn.test/rules.txt,policy=Proxy
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
https://cdn.test/rules.txt,Proxy,policy=DIRECT
```

`policy` — политика удалённого набора правил, её значение — имя политики, и совпадение внутри набора использует эту политику; позиционная форма действует только в первом сегменте после URL, `policy=` можно записывать в любом сегменте после URL и при записи после позиционной формы действует значение `policy=`, а при пропуске политика — `DIRECT`.

### tag {#tag}

```text
https://cdn.test/rules.txt,Proxy,tag=Пример
```

`tag` игнорируется; имя удалённого набора правил генерируется как хеш URL. Порядок относительно `policy` и `enabled` не ограничен.

### enabled {#enabled}

```text
https://cdn.test/rules.txt,Proxy,enabled=false
https://cdn.test/rules.txt,Proxy,ENABLED=FALSE
```

`enabled` определяет, включена ли строка; строка с `enabled=false` не включена и набор правил не входит в правила, а при пропуске строка включена. Имя и `false` не зависят от регистра.
