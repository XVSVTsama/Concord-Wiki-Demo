---
description: "Concord MITM 运行时 API：Quantumult X 形式的对象。"
---

# Quantumult X 兼容对象 {#quantumult}

脚本中写有以下任一形式时，脚本中另有 Quantumult X 形式的对象：`$task.fetch`、`$prefs.`、`$notify(`。同时未写以下形式：`$httpClient`、`$persistentStore`、`$notification`

### $task.fetch {#task-fetch}

```javascript
$task.fetch("https://api.example.com/")
```

`$task.fetch(request)` 返回 Promise。

#### 结果 {#task-fetch-result}

结果含：`statusCode`、`headers`、`body`、`bodyBytes`

#### opts {#task-fetch-opts}

`opts.redirection`、`opts['skip-cert-verify']`。以上选项生效。

### $prefs.valueForKey {#prefs-valueforkey}

```javascript
$prefs.valueForKey("key")
```

同 `$persistentStore` 的读。读不到时返回 `undefined`。

### $prefs.setValueForKey {#prefs-setvalueforkey}

```javascript
$prefs.setValueForKey("value", "key")
```

同 `$persistentStore` 的写。

### $prefs.removeAllValues {#prefs-removeallvalues}

```javascript
$prefs.removeAllValues()
```

无操作，始终返回 `false`，不会删除任何值。

### $prefs.removeValueForKey {#prefs-removevalueforkey}

```javascript
$prefs.removeValueForKey("key")
```

同 `$persistentStore` 的删除。

### $notify {#notify}

```javascript
$notify("title", "subtitle", "message")
```

`$notify(title, subtitle, message, options)`：同 `$notification.post`。
