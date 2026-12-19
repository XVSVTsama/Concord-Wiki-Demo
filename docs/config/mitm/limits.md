---
description: "Concord MITM：limits 上限。"
---

# limits {#limits}

```{.yaml linenums="1"}
mitm:
  limits:
    script-concurrency: 4
    max-body-size: 10485760
    max-sessions: 0
```

映射，默认为空，字段为 MITM 的资源上限。各平台缺省相同。

### 正数 {#limits-positive}

为正数的字段覆盖缺省值。

### 零或负数 {#limits-non-positive}

写零或负数则保持缺省。

### 脚本固定上限 {#limits-script-fixed}

#### $persistentStore {#limits-persistent-store}

```javascript
$persistentStore.write(value, key)
```

总量上限 8 MiB。单值上限 4 MiB。

#### console.log {#limits-console-log}

```javascript
console.log(message)
```

为手动运行保留至多 200 行。

#### $httpClient {#limits-http-client}

```javascript
$httpClient.get(url, callback)
```

至多跟随 20 次重定向。`timeout` 缺省 5 秒，小于 300 按秒计、300 及以上按毫秒计。

### script-concurrency {#script-concurrency}

```yaml
script-concurrency: 4
```

同时运行的脚本数上限，HTTP、任务与钩子脚本合计计数。默认 `4`。

### max-body-size {#max-body-size}

```yaml
max-body-size: 10485760
```

正文处理上限（字节）。默认 `10 MiB`。

### body-buffer {#body-buffer}

```yaml
body-buffer: 83886080
```

请求与响应正文合计的缓冲上限。正数值低于 `max-body-size` 时按 `max-body-size` 取值。默认 `80 MiB`。脚本返回并随消息发送的正文（含直接应答）在发送前也计入此缓冲；空间不足时本次运行按失败处理，消息按原样发出，请求脚本原本要直接应答的请求改为发往上游。

#### 未写 body-buffer {#body-buffer-unset}

上限为 `2 × script-concurrency × max-body-size`。且不小于 `max-body-size`。

### script-memory {#script-memory}

```yaml
script-memory: 503316480
```

脚本内存总量上限。默认 `480 MiB`。配置值必须不小于 `script-concurrency`，否则配置被拒。

#### 每个并发脚本 {#script-memory-per-script}

每个并发脚本的上限为总量除以 `script-concurrency`。

#### 未写 script-memory {#script-memory-unset}

上限为 `12 × script-concurrency × max-body-size`。

### capture-entries {#capture-entries}

```yaml
capture-entries: 2000
```

保留的 HTTP 捕获记录数上限。默认 `2000`。

### capture-bytes {#capture-bytes}

```yaml
capture-bytes: 67108864
```

捕获正文字节上限。默认 `64 MiB`。

### certificate-cache {#certificate-cache}

```yaml
certificate-cache: 1024
```

缓存的叶子证书数量上限。默认 `1024`。

### max-sessions {#max-sessions}

```yaml
max-sessions: 0
```

并发解密 TLS 会话上限。默认 `0`（不限）。
