---
description: "Concord MITM 脚本运行时 API：$request、$response、$done 与全局对象。"
---

# 运行时 API {#runtime}

一次运行中设置的全局变量在下一次运行中不出现。

## $done {#runtime-done}

`$done(...)` 给出结果并结束本次运行。

## return {#runtime-return}

脚本顶层可写 `return`。

- [请求与响应对象](runtime-request-response.md)
- [$done](runtime-done.md)
- [全局对象](runtime-globals.md)
- [Quantumult X 兼容对象](runtime-quantumult-x.md)
