# Наборы правил {#rule-providers}

`rule-providers` объявляет наборы правил по именам для ссылок через `RULE-SET` в [`rules`](rules.md#rules), содержимое пишется встроенно или задаётся по URL:

```yaml
rule-providers:
  extra:
    behavior: domain
    type: inline
    payload:
      - ads.example.com
      - tracker.example.net
  remote:
    behavior: ipcidr
    format: mrs
    url: https://cdn.test/remote.mrs
    interval: 86400
```

## behavior {#behavior}

```yaml
    behavior: domain
```

Значения: `domain`, `ipcidr`, `classical`, обязательно; объявляет форму содержимого, определяя чтение каждого элемента [`payload`](#payload) и удалённого содержимого, рядом с [`format`](#format), отвечающим за формат файла.

Каждый элемент `classical` — правило без политики, записанное как строка `rules` без политики, исходящий при совпадении задаёт политика ссылающейся строки `RULE-SET`.

## format {#format}

```yaml
    format: mrs
```

Значения: `yaml`, `text`, `mrs`, без него — `yaml`; удалённое содержимое читается по `format`, а встроенное содержимое толкуется непосредственно по `behavior`; при `behavior: classical` формат — `yaml` или `text`.

## type {#type}

```yaml
    type: inline
```

Значения: `inline`, `http`, без него — `http`; содержимое `inline` пишется в `payload` элемента, содержимое `http` задаётся его `url`.

## payload {#payload}

```yaml
    payload:
      - ads.example.com
      - tracker.example.net
```

Тип: список; обязательное содержимое набора правил при `type: inline`, каждый элемент — в форме `behavior`. Отсутствие `payload` приводит к отклонению всего набора правил, пустой список допустим.

## url {#url}

```yaml
    url: https://cdn.test/remote.mrs
```

Тип: строка; содержимое читается по `format` и толкуется по `behavior`, интервал обновления задаёт [`interval`](#interval) элемента, обязательно при `type: http` или опущенном `type`, без него удалённого содержимого у набора нет.

## interval {#interval}

```yaml
    interval: 86400
```

Тип: целое число (секунды), действует только на удалённое содержимое; без него интервал обновления — значение хоста по умолчанию, `0` — без обновлений.
