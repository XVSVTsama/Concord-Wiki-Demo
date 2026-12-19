# body-rewrite {#http-body-rewrite}

Тип: список, одна строка на элемент. Без него: записей перезаписи тела нет.

```yaml
http:
  body-rewrite:
    - ^https://api\.example\.com/ response-jq del(.ads)
    - ^https://api\.example\.com/ response-json-del data.ads
    - ^https://api\.example\.com/ response-replace-regex "ad":true "ad":false
```

## `^https://api\.example\.com/ response-jq del(.ads)` {#body-rewrite-form}

Этап — `request` или `response`; все совпавшие элементы выполняются по порядку списка, последующие видят изменения тела от предыдущих.

## Пути ключей {#body-rewrite-key-path}

Пути ключей — как в Loon, например `data.ads[0].id`, с необязательным префиксом `$` или `$.`; значение, записываемое `json-add` или `json-replace`, — это значение JSON, если записано как JSON, иначе эта строка.

## replace-regex {#body-rewrite-replace-regex}

Аргументы — пары «регулярное выражение и замена», возможно несколько, каждая пара без пробелов, замена может ссылаться на группы захвата; пары выполняются по очереди, каждая видит результат предыдущей.

## jq {#body-rewrite-jq}

Аргумент — выражение jq, берётся как остаток строки и может содержать пробелы; jq выполняется на теле.

## json-add {#body-rewrite-json-add}

Аргументы — пары «путь ключа и значение»; записываются только отсутствующие или `null` пути.

## json-replace {#body-rewrite-json-replace}

Аргументы — пары «путь ключа и значение»; затрагиваются только пути, не являющиеся ни `null`, ни `false`.

## json-del {#body-rewrite-json-del}

Аргумент — путь ключа; удаляются только пути, не являющиеся ни `null`, ни `false`.
