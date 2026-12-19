---
description: "MITM в Concord: modules, module-policy, decrypt-tls, ca-fingerprint и module-language."
---

# modules / module-policy / decrypt-tls / ca-fingerprint / module-language

## modules {#modules}

```yaml
modules:
  - name: example
    path: example.sgmodule
```

Список, по умолчанию пуст. Объявление модулей, параметры и сопоставление политик см. в [обзоре модулей](modules/index.md). Surge, Loon, Quantumult X, Stash

## module-policy {#module-policy}

```yaml
module-policy:
  Proxy: ИмяГруппыУзлов
```

Словарь, по умолчанию пуст. Сопоставляет имена политик, записанные в модулях, именам исходящих подключений в конфигурации.

## decrypt-tls {#decrypt-tls}

```yaml
decrypt-tls: true
```

Логическое значение, по умолчанию не задано. Когда выключено, HTTPS перенаправляется как есть, а обрабатывается только открытый HTTP. Хост-приложение записывает это поле по состоянию доверия к CA.

## ca-fingerprint {#ca-fingerprint}

```yaml
ca-fingerprint: "<fingerprint>"
```

Для `ca-fingerprint` строка, по умолчанию пуста. Записывает отпечаток CA, проверенного хостом; TLS расшифровывается только этим CA. Это поле записывает хост-приложение.

## module-language {#module-language}

```yaml
module-language: zh-Hans
```

Для `module-language` строка, по умолчанию пуста. Требования модулей оцениваются на этом языке, например `zh-Hans`.
