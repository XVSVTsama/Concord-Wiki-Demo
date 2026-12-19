# Hosts {#hosts-page}

`hosts` — ключ верхнего уровня рядом с `dns`, сопоставление доменов (допустим подстановочный `*`) с целями разрешения; без него `hosts` профиля не меняется:

```yaml
hosts:
  api.example.com: 203.0.113.10
  cdn.example.com:
    - 203.0.113.11
    - 203.0.113.12
  internal.example.com: server:1.1.1.1
```

## hosts {#hosts}

Значение — IP, домен-алиас или их список в порядке целей, попадает в `hosts` профиля.

### `server:1.1.1.1` {#hosts-server}

```yaml
hosts:
  internal.example.com: server:1.1.1.1
```

`nameserver-policy` этого домена, формы серверов как в `dns`; `server:` пишется в одном значении, не вперемешку со списком целей.

### `script:clean` {#hosts-script}

```yaml
hosts:
  internal.example.com: script:clean
```

Разрешается этим `dns`-скриптом, имя — после `script:`; тоже только одно значение.
