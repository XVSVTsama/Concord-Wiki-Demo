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

[Common Fields](./index.md)

## username

Required; the SSH login username.

## password

SSH login password. You can provide only this or `private-key`, or provide both.

## private-key

Client private key; can be written directly as PEM text or given as a path to a private key file. Supports common client key types such as RSA.

## private-key-passphrase

Passphrase needed to unlock the private key.

## host-key

Pre-agreed server host public keys, given as a string array with each entry in `algorithm base64` format. If left empty, host keys are not restricted.

## host-key-algorithms

List of allowed host key algorithms (string array), e.g. `ssh-ed25519`.
