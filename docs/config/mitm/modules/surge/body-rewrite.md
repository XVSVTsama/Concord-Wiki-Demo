# 正文重写 {#body-rewrite}

`[Body Rewrite]` 用正则替换文本正文，或用 jq 修改 JSON 请求和响应。

```text
[Body Rewrite]
http-request ^https?://example\.com/ value abc
http-response ^https?://example\.com/ documents Surge
http-response-jq ^https?://example\.com/ .headers |= with_entries(select(.key | test("^X-") | not))
```

## 正则重写 {#regex}

每行以 `http-request` 或 `http-response` 开头，后面依次是 URL 正则、正文正则和替换内容；之后可以继续添加多组成对的正则和替换内容。替换支持 `$1` 等捕获组引用，`^` 和 `$` 按正文每行匹配。

正文必须是有效 UTF-8 文本。多个命中规则按顺序执行；即使原请求没有正文，也可以用 `^$` 生成正文。模块正文重写受门控：流式正文、gRPC、资源压力、编码条件不满足或无法取得资源租约时跳过，通过这些条件后才按行执行。

## jq 重写 {#jq}

`http-request-jq` 和 `http-response-jq` 的第三个参数是 jq 表达式。正文必须是 JSON；表达式产生空输出、JSON 无效或表达式无效时保留原正文（空输出不记录提示，JSON 无效仅记录 debug 日志，表达式失败记录警告）。

正文重写需要缓存完整正文，只有在 HTTP 引擎中处理的请求适用；HTTPS 必须先启用对应主机的 MITM。行进入配置 `mitm.body-rewrite` 并跟在配置自身行之后（模块间按模块顺序、段内按行序，省略本段不变），命中的行全部按顺序执行、后面的行看到前面改过的正文。正文重写先于 HTTP 脚本执行，脚本会收到改写后的正文。