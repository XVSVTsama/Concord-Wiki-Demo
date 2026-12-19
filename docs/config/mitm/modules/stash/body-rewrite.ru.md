# body-rewrite {#http-body-rewrite}

Перезапись тела HTTP по URL-регулярному выражению изменяет тело запроса или ответа. Тип — список, каждый элемент записывается как «регулярное выражение URL, действие, выражение»; выполняется в порядке конфигурации, и поздние правила видят тело, созданное ранними. Stash автоматически обрабатывает сжатое тело.

```yaml
http:
  body-rewrite:
    - '^https://api\.example\.com/ response-replace-regex old new'
    - '^https://api\.example\.com/ response-jq del(.debug) | .name = "Stash"'
    - '^https://api\.example\.com/ response-json-replace data.name "Stash"'
    - '^https://api\.example\.com/ response-json-add meta.enabled true'
    - '^https://api\.example\.com/ response-json-del debug internal.trace'
```

## `^https://api\.example\.com/ response-jq del(.ads)` {#body-rewrite-form}

Если действие начинается с `request-`, изменяется тело запроса; если с `response-` — тело ответа.

## Пути ключей {#body-rewrite-key-path}

Путь в JSON-действиях не обязан начинаться с точки; можно обращаться к элементам массива, например `items[0].name`. Значение записывается как литерал jq/JSON и передаётся одним аргументом без пробелов.

## replace-regex {#body-rewrite-replace-regex}

`request-replace-regex` и `response-replace-regex` принимают одну или несколько пар «регулярное выражение и замена». Каждое регулярное выражение заменяется глобально и выполняется в порядке записи; в замене можно использовать `$1`, `${1}`, `$0` и `$$`.

## jq {#body-rewrite-jq}

`request-jq` и `response-jq` получают тело как входной JSON и создают новый JSON-текст выражением jq; допускаются присваивания, удаление, фильтрация и конвейеры. Если тело не является корректным JSON, исходный текст сохраняется.

## json-add {#body-rewrite-json-add}

Формат действия — «путь значение [путь значение ...]»; запись происходит, если путь отсутствует или текущее значение равно `null`, существующее не-`null` значение сохраняется.

## json-replace {#body-rewrite-json-replace}

Формат действия — «путь значение [путь значение ...]»; замена происходит, только если текущее значение не равно ни `null`, ни `false`.

## json-del {#body-rewrite-json-del}

Формат действия — «путь [путь ...]»; удаление происходит, только если текущее значение не равно ни `null`, ни `false`.
