---
description: "Модули MITM в Concord: распознавание четырёх форматов Surge, Loon, Quantumult X и Stash, порядок слияния и module-policy."
---

# Модули {#index}

```{.yaml linenums="1"}
mitm:
  enable: true
  modules:
    - name: example
      path: example.sgmodule
```

```{.yaml linenums="1"}
mitm:
  enable: true
  modules:
    - name: inline-example
      text: |
        [MITM]
        hostname = %APPEND% *.example.com
```

`mitm.modules` перечисляет модули. Concord читает модули форматов Surge, Loon, Quantumult X и Stash. Даётся одно из `path` и `text`.

## Surge {#format-surge}

```text
#!name=example
[MITM]
hostname = %APPEND% *.example.com
```

`.sgmodule`, текст с разделами, `#!arguments` объявляет аргументы. [Модули Surge](surge/index.md)

## Loon {#format-loon}

```text
[Rewrite]
```

Плагин: разделы Surge плюс `[Rewrite]`, `[Argument]` и строки нового стиля. [Плагины Loon](loon/index.md)

## Quantumult X {#format-quantumult-x}

```text
[rewrite_local]
```

Фрагмент: голые строки и разделы вида `[rewrite_local]`. [Фрагменты Quantumult X](quantumult-x/index.md)

## Stash {#format-stash}

```text
http:
```

`.stoverride`, YAML-переопределение. [Переопределения Stash](stash/index.md). Формат распознаётся по содержимому, см. [Распознавание формата](recognition.md#recognition).

## name {#name}

```yaml
modules:
  - name: example
    path: example.sgmodule
```

Имя модуля, строка, по умолчанию пусто, уникально среди модулей.

## path {#path}

Путь файла модуля, строка без значения по умолчанию, относительно каталога `mitm/` в домашнем каталоге.

## text {#text}

```yaml
modules:
  - name: inline-example
    text: |
      [MITM]
      hostname = %APPEND% *.example.com
```

Полный текст модуля, строка без значения по умолчанию, записанный прямо в конфигурации. Альтернатива `path`; если даны оба, `text` имеет приоритет.

## enabled {#enabled}

```yaml
modules:
  - name: example
    path: example.sgmodule
    enabled: false
```

Включён ли модуль, логическое значение, по умолчанию включён (`true`). Когда выключен (`false`), содержимое модуля не сливается, а удалённые файлы, на которые он ссылается, не загружаются.

## arguments {#arguments}

```{.yaml linenums="1"}
mitm:
  modules:
    - name: example
      path: example.sgmodule
      arguments:
        host: api.example.com
        on: true
```

Значения параметров, передаваемые модулю, сопоставление, по умолчанию пусто. Ключи — имена параметров, значения — значения, заданные этим параметрам.

### Скалярные значения {#arguments-scalars}

Значения служат значениями параметров в текстовой форме. Скаляры YAML, такие как логические значения и числа, считаются в их текстовой форме.

### null {#arguments-null}

Значение параметра `null` пусто.

### Тип параметра {#arguments-type}

Тип параметра определяется собственным объявлением модуля; см. страницы форматов.

### Объявленные параметры, которые не заданы {#arguments-default}

Объявленные параметры, не заданные здесь, берут значение по умолчанию из объявления.

## attachments {#attachments}

```yaml
modules:
  - name: example
    path: example.sgmodule
    attachments:
      clean.js: clean.js
```

Сопоставление относительных путей, на которые ссылается модуль, с файлами в каталоге ресурсов, по умолчанию пусто. Ключи — относительные пути, записанные в модуле, значения — имена файлов в `mitm/resources/` под домашним каталогом.

### Ссылки по относительному пути {#attachments-references}

скрипты, файлы Map Local, файлы jq, наборы правил Ссылки по относительному пути, такие как выше, через это сопоставление соответствуют действительным файлам.

### Ссылки URL {#attachments-url-references}

Ссылки URL `http://`/`https://` см. в [Удалённые файлы](merge-order.md#remote-files-ready).

## module-policy {#module-policy}

```{.yaml linenums="1"}
mitm:
  module-policy:
    Proxy: имя-группы-прокси
```

`module-policy` пишется под `mitm` и действует на все модули. Сопоставление имён политик модулей с именами исходящих конфигурации, по умолчанию пусто.

### Сопоставленные имена {#module-policy-mapped}

Имена политик в правилах модулей через это сопоставление соответствуют именам исходящих в конфигурации.

### Несопоставленные имена {#module-policy-unmapped}

Несопоставленные имена соответствуют исходящим с тем же именем.

### Встроенные политики {#module-policy-builtins}

`DIRECT`, `REJECT`, `REJECT-DROP`, `REJECT-NO-DROP`, `REJECT-TINYGIF`, `REJECT-IMG`, `REJECT-DICT`, `REJECT-ARRAY`, `REJECT-200`, `REJECT-VIDEO`. Встроенные политики, такие как выше, не сопоставляются.

## module-language {#module-language}

```{.yaml linenums="1"}
mitm:
  module-language: zh-Hans
```

`module-language` пишется под `mitm` и действует на все модули. Строка, по умолчанию пусто. Переменная `LANGUAGE` выражений требования принимает это значение; см. [Выражения требования](requirement.md#requirement).

- [`.sgmodule` / `[Rewrite]` / `[rewrite_local]` / `.stoverride`](recognition.md)
- [Комментарии и ключи #!](meta.md)
- [`#!requirement`](requirement.md)
- [`modules`](merge-order.md)
