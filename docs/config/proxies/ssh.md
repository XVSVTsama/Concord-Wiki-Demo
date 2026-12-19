# SSH


```{.yaml linenums="1"}
proxies:
- name: "ssh-out"
  type: ssh
  server: 127.0.0.1
  port: 22
  username: root
  # password: "password"
  # private-key: |
  #   -----BEGIN OPENSSH PRIVATE KEY-----
  #   ...
  #   -----END OPENSSH PRIVATE KEY-----
  # private-key-passphrase: "password"
  # host-key:
  # - "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI..."
  # host-key-algorithms:
  # - ssh-ed25519
```

[通用字段](./index.md)

## username

必填，SSH 登录用户名。

## password

SSH 登录密码。可以与 `private-key` 只填一个，也可以两者都填。

## private-key

客户端私钥，可直接写 PEM 文本，也可给出私钥文件路径。支持 RSA 等常见客户端密钥类型。

## private-key-passphrase

解锁该私钥所需的口令。

## host-key

预先约定的服务端主机公钥，以字符串数组给出，每项为 `算法 base64` 格式。留空时不对主机密钥做限制。

## host-key-algorithms

允许接受的主机密钥算法列表（字符串数组），例如 `ssh-ed25519`。
