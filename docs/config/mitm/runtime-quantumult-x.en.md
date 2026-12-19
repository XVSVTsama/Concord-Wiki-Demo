---
description: "Concord MITM runtime API: Quantumult X form objects."
---

# Quantumult X compatibility objects {#quantumult}

When a script contains any of these forms, it also has Quantumult X form objects: `$task.fetch`, `$prefs.`, `$notify(`. And it does not contain these forms: `$httpClient`, `$persistentStore`, `$notification`

### $task.fetch {#task-fetch}

```javascript
$task.fetch("https://api.example.com/")
```

`$task.fetch(request)` returns a Promise.

#### Result {#task-fetch-result}

The result holds: `statusCode`, `headers`, `body`, `bodyBytes`

#### opts {#task-fetch-opts}

`opts.redirection`, `opts['skip-cert-verify']`. The options above take effect.

### $prefs.valueForKey {#prefs-valueforkey}

```javascript
$prefs.valueForKey("key")
```

The read of `$prefs`, as `$persistentStore`. Returns `undefined` when absent.

### $prefs.setValueForKey {#prefs-setvalueforkey}

```javascript
$prefs.setValueForKey("value", "key")
```

The write of `$prefs`, as `$persistentStore`.

### $prefs.removeAllValues {#prefs-removeallvalues}

```javascript
$prefs.removeAllValues()
```

A no-op that always returns `false` and deletes no values.

### $prefs.removeValueForKey {#prefs-removevalueforkey}

```javascript
$prefs.removeValueForKey("key")
```

The delete of `$prefs`, as `$persistentStore`.

### $notify {#notify}

```javascript
$notify("title", "subtitle", "message")
```

`$notify(title, subtitle, message, options)`: as `$notification.post`.
