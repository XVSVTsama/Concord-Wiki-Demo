---
description: "Модули MITM в Concord: строки комментариев и ключи #!name, #!desc, #!author, #!icon, #!homepage, #!category, #!system и #!tag."
---

# Комментарии и ключи #!

## Строки комментариев {#meta-comments}

```text
# …

; …
// …
```

### Строки объявлений #! {#meta-declarations}

### #!name=example {#meta-name}

Имя модуля.

### #!desc=example {#meta-desc}

Описание.

### #!author=example {#meta-author}

Автор.

### #!icon=https://example.com/icon.png {#meta-icon}

Значок.

### #!homepage=https://example.com/ {#meta-homepage}

Домашняя страница.

### #!category=example {#meta-category}

Категория.

### #!arguments-desc=example {#meta-arguments-desc}

Описание аргументов.

### #!system=iOS {#meta-system}

Только показывает значение текущей среды; не включает и не отключает модуль. Сохранение модуля определяется `#!requirement`.

### #!tag=example {#meta-tag}

Категория Loon; категория, когда `#!category` не дан

### Значения ключей {#meta-values}

Для этих ключей первое непустое значение является значением. `\n` в значении — перевод строки.
