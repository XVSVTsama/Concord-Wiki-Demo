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

[Общие поля](./index.md)

## username

Обязательное поле: имя пользователя для входа по SSH.

## password

Пароль для входа по SSH. Можно указать только его или только `private-key`, либо задать оба.

## private-key

Клиентский закрытый ключ: можно указать текст PEM или путь к файлу ключа. Поддерживаются распространённые типы клиентских ключей, например RSA.

## private-key-passphrase

Парольная фраза для разблокировки этого закрытого ключа.

## host-key

Заранее заданные открытые ключи хоста сервера в виде массива строк, каждый элемент в формате `алгоритм base64`. Если оставить пустым, ключи хоста не ограничиваются.

## host-key-algorithms

Список допустимых алгоритмов ключа хоста (массив строк), например `ssh-ed25519`.
