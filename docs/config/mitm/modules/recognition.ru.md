---
description: "Модули MITM в Concord: распознавание форматов Surge, Loon, Quantumult X и Stash."
---

# `.sgmodule` / `[Rewrite]` / `[rewrite_local]` / `.stoverride` {#recognition}

### Stash {#recognition-stash}

Нет строки вида `[…]`, читается как YAML, а верхний уровень содержит один из этих ключей: `http`, `script-providers`, `cron`, `rules`, `tiles`, `dns`, `hosts`

### Loon {#recognition-loon}

Присутствует один из этих разделов: `[Rewrite]`, `[Argument]`, `[Remote Rule]`, `[Plugin]`

### Quantumult X {#recognition-quantumult-x}

Присутствует один из этих разделов: `[rewrite_local]`, `[filter_local]`, `[task_local]`, `[rewrite_remote]`, `[filter_remote]`, `[server_remote]`. Или распознаваемая голая строка Quantumult X перед первым разделом.

### Surge {#recognition-surge}

Значение по умолчанию для остального текста с разделами.

### Разделы между форматами {#recognition-cross-format}

Разделы Surge также действуют в плагинах Loon. `[MITM]` также действует во фрагментах Quantumult X.
