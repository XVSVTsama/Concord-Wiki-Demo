---
description: "Строка перезаписи header-rewrite MITM в Concord: добавление, удаление и замена заголовков запроса и ответа."
---

# header-rewrite {#header-rewrite}

```text
^https://api\.example\.com/ header-add X-Client concord
http-response ^https://api\.example\.com/ header-del X-Powered-By
http-response ^https://api\.example\.com/ response-head "^HTTP/1\.1 200" header-add X-Seen yes
```

## Префикс направления {#header-rewrite-direction}

Префикс направления по умолчанию — `http-request`. Префиксы и имена действий нечувствительны к регистру.

## Порядок выполнения {#header-rewrite-order}

Все совпавшие строки выполняются в порядке списка. Последующие строки видят заголовки такими, какими их изменили предыдущие.

## Значение берёт остаток строки {#header-rewrite-value-to-end}

Значение в `header-add` и `header-replace` берёт весь оставшийся текст до конца строки и может содержать пробелы.

## Замена по регулярному выражению {#header-rewrite-regex}

Замена по регулярному выражению может ссылаться на группы захвата. Когда целевой заголовок `header-replace-regex` отсутствует или не совпадает, заголовки не меняются.

## Регистр имён заголовков {#header-rewrite-name-case}

Действия с заголовками ищут заголовки по имени без учёта регистра.

## Замена всех заголовков {#header-rewrite-whole-head}

```text
http-request ^https://api\.example\.com/legacy header-text-replace "^GET " "POST "
http-response ^https://api\.example\.com/ header-text-replace "^HTTP/1\.1 404" "HTTP/1.1 200"
```

После замены всех заголовков метод и путь запроса и код статуса ответа могут отличаться от исходных, а путь начинается с `/`. Целевой хост остаётся исходным хостом.

## header-add {#header-add}

```text
http-request ^https://api\.example\.com/ header-add X-Client concord
```

Добавить заголовок. Если заголовок с тем же именем уже есть, они сосуществуют, а не перекрывают друг друга

## header-replace {#header-replace}

```text
http-request ^https://api\.example\.com/ header-replace User-Agent MyApp/2.0 (iPhone)
```

Заменить все значения одноимённого заголовка этим одним. Если такого заголовка изначально нет, заголовки остаются без изменений

## header-del {#header-del}

```text
http-response ^https://api\.example\.com/ header-del X-Powered-By
```

Удалить все значения одноимённого заголовка. Если его изначально нет, заголовки остаются без изменений

## header-replace-regex {#header-replace-regex}

```text
http-request ^https://api\.example\.com/ header-replace-regex Cookie "session=([0-9a-f]+)" "session=$1; theme=dark"
```

Выполнить замену по регулярному выражению в каждом значении одноимённого заголовка, заменяются все совпадения в значении

## header-text-replace {#header-text-replace}

```text
http-request ^https://api\.example\.com/legacy header-text-replace "^GET " "POST "
```

Выполнить замену по регулярному выражению во всём тексте заголовков, заменяются все совпадения, могут меняться метод, путь, код статуса и заголовки
