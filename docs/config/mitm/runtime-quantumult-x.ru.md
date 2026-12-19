---
description: "API среды выполнения MITM в Concord: объекты формы Quantumult X."
---

# Объекты совместимости Quantumult X {#quantumult}

Когда скрипт содержит любую из этих форм, у него также есть объекты формы Quantumult X: `$task.fetch`, `$prefs.`, `$notify(`. И он не содержит этих форм: `$httpClient`, `$persistentStore`, `$notification`

### $task.fetch {#task-fetch}

```javascript
$task.fetch("https://api.example.com/")
```

`$task.fetch(request)` возвращает Promise.

#### Результат {#task-fetch-result}

Результат содержит: `statusCode`, `headers`, `body`, `bodyBytes`

#### opts {#task-fetch-opts}

`opts.redirection`, `opts['skip-cert-verify']`. Опции выше действуют.

### $prefs.valueForKey {#prefs-valueforkey}

```javascript
$prefs.valueForKey("key")
```

Чтение `$prefs`, как `$persistentStore`. Возвращает `undefined`, когда отсутствует.

### $prefs.setValueForKey {#prefs-setvalueforkey}

```javascript
$prefs.setValueForKey("value", "key")
```

Запись `$prefs`, как `$persistentStore`.

### $prefs.removeAllValues {#prefs-removeallvalues}

```javascript
$prefs.removeAllValues()
```

Ничего не делает, всегда возвращает `false` и не удаляет значения.

### $prefs.removeValueForKey {#prefs-removevalueforkey}

```javascript
$prefs.removeValueForKey("key")
```

Удаление `$prefs`, как `$persistentStore`.

### $notify {#notify}

```javascript
$notify("title", "subtitle", "message")
```

`$notify(title, subtitle, message, options)`: как `$notification.post`.
