# 外部控制

## external-controller

配置用于通过 RESTful API 控制 Concord 内核的外部控制服务。

独立运行时从配置文件读取本节字段；嵌入 Concord 的应用自行设置这些值，配置文件中的对应字段会被忽略。

API 监听地址，默认空，表示不开启监听。

```{.yaml linenums="1"}
external-controller: 127.0.0.1:9090
```

### secret

API 访问密钥，默认空。请求需通过 `Authorization: Bearer <secret>` 标头携带该密钥。

```{.yaml linenums="1"}
secret: ""
```

### external-controller-cors

API 的跨域请求（CORS）配置。

`allow-origins` 指定允许调用 API 的浏览器来源，默认 `['*']`，写成空列表时同样按 `*` 处理。`allow-private-network` 控制是否允许私有网络访问，默认 `true`。

```{.yaml linenums="1"}
external-controller-cors:
  allow-origins:
    - '*'
  allow-private-network: true
```
