---
description: "Обзор конфигурации Concord: поля верхнего уровня формата Clash profile, минимальный пример и ссылки на главы конфигурации."
---

# Обзор архитектуры конфигурации

Файл конфигурации — это профиль Clash в формате YAML.

Поля верхнего уровня делятся на глобальные скаляры и разделы конфигурации. Глобальные скаляры — например, порты, режим и журналирование. Разделы конфигурации — например, `dns`, `tun`, `proxies` и `rules`.

<div class="grid cards" markdown>

- :material-cog-outline: &nbsp; __[Общие настройки][general]__

    Скалярные поля верхнего уровня, внешнее управление, данные Geo

- :material-login: &nbsp; __[Входящий трафик][inbound]__

    Прокси-порты, TUN, серверы `listeners`

- :material-logout: &nbsp; __[Исходящие прокси][proxie]__

    Протоколы узлов и общие поля

- :material-format-list-group: &nbsp; __[Группы прокси][proxy-group]__

    Группы выбора маршрута: select, url-test, smart и др.

- :material-shuffle-variant: &nbsp; __[Правила маршрутизации][rule]__

    Синтаксис правил и порядок сопоставления

- :material-dns-outline: &nbsp; __[DNS][dns]__

    Вышестоящие (upstream) серверы, fake-ip, hosts

- :material-shield-lock: &nbsp; __[MITM][mitm]__

    Перехват HTTPS, перезапись, скрипты и модули

- :material-lan: &nbsp; __[Mesh][mesh]__

    Подключение к tailnet и перехват маршрутизации

</div>

## Минимальный пример

```{.yaml linenums="1"}
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
ipv6: true
external-controller: 127.0.0.1:9090
secret: ""

proxies:
- name: example
  type: socks5
  server: 127.0.0.1
  port: 1080

proxy-groups:
- name: PROXY
  type: select
  proxies:
  - example
  - DIRECT

rules:
- DOMAIN-SUFFIX,example.com,PROXY
- MATCH,DIRECT
```

Полную конфигурацию с подписками, группой smart и закомментированными переключателями см. в [полном примере](../handbook/example.md).

Узлы, которые не удалось разобрать, откладываются и перечисляются в JSON-предупреждениях вывода; остальная часть загружается как обычно. Узел, ошибка которого возникает позже, на этапе построения исходящего подключения, также откладывается с предупреждением; `-t` только проверяет разбор конфигурации и не выполняет построение исходящих подключений.

## Структура верхнего уровня

### `mixed-port`

Смешанный входящий порт HTTP и SOCKS; `0` отключает. [Входящие](inbound/index.md)

### `port`

Входящий порт HTTP-прокси; `0` отключает. [Входящие](inbound/index.md)

### `socks-port`

Входящий порт SOCKS-прокси; `0` отключает. [Входящие](inbound/index.md)

### `redir-port`

Входящий порт redirect; `0` отключает. [Входящие](inbound/index.md)

### `tproxy-port`

Входящий порт TProxy; `0` отключает. [Входящие](inbound/index.md)

### `allow-lan`

Разрешить устройствам локальной сети доступ к прокси; по умолчанию `false`. [Общие настройки](general.md)

### `bind-address`

Адрес привязки портов прокси; по умолчанию `"*"`. [Общие настройки](general.md)

### `lan-allowed-ips`

Диапазоны IP источника, которым разрешено подключение. [Общие настройки](general.md)

### `lan-disallowed-ips`

Диапазоны IP источника, которым подключение запрещено. [Общие настройки](general.md)

### `authentication`

Имя пользователя и пароль для аутентификации входящих прокси. [Общие настройки](general.md)

### `skip-auth-prefixes`

Диапазоны IP, для которых пропускается аутентификация. [Общие настройки](general.md)

### `mode`

Режим работы: `rule`, `global`, `direct`; по умолчанию `rule`. [Общие настройки](general.md)

### `log-level`

Уровень журналирования; по умолчанию `info`. [Общие настройки](general.md)

### `ipv6`

Разрешить ядру принимать трафик IPv6; по умолчанию `true`. [Общие настройки](general.md)

### `find-process-mode`

Режим сопоставления процессов; по умолчанию `strict`. [Общие настройки](general.md)

### `unified-delay`

Единый замер задержки; по умолчанию `false`. [Общие настройки](general.md)

### `tcp-concurrent`

Параллельные TCP-подключения; по умолчанию `false`. [Общие настройки](general.md)

### `keep-alive-idle`

Максимальное время простоя TCP Keep Alive в секундах. [Общие настройки](general.md)

### `keep-alive-interval`

Интервал пакетов TCP Keep Alive в секундах. [Общие настройки](general.md)

### `disable-keep-alive`

Отключить TCP Keep Alive; по умолчанию `false`. [Общие настройки](general.md)

### `interface-name`

Исходящий интерфейс. [Общие настройки](general.md)

### `routing-mark`

Метка трафика по умолчанию для исходящих подключений в Linux. [Общие настройки](general.md)

### `global-ua`

UA для загрузки внешних ресурсов. [Общие настройки](general.md)

### `external-controller`

Адрес прослушивания Clash REST API. [Общие настройки](general.md)

### `secret`

Секрет доступа к API. [Общие настройки](general.md)

### `external-controller-cors`

Настройки заголовков CORS для API. [Общие настройки](general.md)

### `dns`

Настройки разрешения DNS. [DNS](dns/index.md)

### `hosts`

Статическое сопоставление хостов. [hosts](dns/hosts.md)

### `tun`

Входящий TUN。[Tun](inbound/tun.md)

### `sniffer`

[Сниффинг доменов](sniff/index.md)

### `listeners`

Серверные входящие подключения протоколов. [Входящие](inbound/index.md)

### `ss-config`

Быстрая запись сервера Shadowsocks. [Входящие](inbound/index.md)

### `vmess-config`

Быстрая запись сервера VMess. [Входящие](inbound/index.md)

### `tuic-server`

Настройки сервера TUIC. [Входящие](inbound/index.md)

### `tunnels`

Туннели перенаправления трафика。[Туннели](tunnels.md)

### `proxies`

Исходящие узлы。[Исходящие прокси](proxies/index.md)

### `proxy-providers`

[Провайдеры прокси](proxy-providers/index.md)

### `proxy-groups`

Группы прокси。[Группы прокси](proxy-groups/index.md)

### `rules`

Правила маршрутизации. [Правила маршрутизации](rules/index.md)

### `sub-rules`

Подправила. [Подправила](sub-rule.md)

### `rule-providers`

[Провайдеры правил](rule-providers/index.md)

### `geox-url`

Адреса загрузки данных Geo. [Общие настройки](general.md)

### `geo-auto-update`

Автоматически обновлять данные Geo; по умолчанию `false`. [Общие настройки](general.md)

### `geo-update-interval`

Интервал обновления данных Geo в часах; по умолчанию `24`. [Общие настройки](general.md)

### `profile`

Сохранение выбора групп прокси и сопоставлений fake-ip。[Общие настройки](general.md)

### `tls`

Пользовательские сертификаты CA。[Общие настройки](general.md)

### `mitm`

Перехват HTTPS и модули。[MITM](mitm/index.md)

### `mesh`

Сеть Tailscale。[Mesh](mesh/index.md)

### `ntp`

Синхронизация времени NTP。[NTP](ntp/index.md)

### `experimental`

Экспериментальные параметры。[Экспериментальные настройки](experimental.md)

### `memory-watchdog`

Сторожевой таймер памяти процесса; по умолчанию отключён. [Общие настройки](general.md)

### `memory-limit`

Фиксированный лимит памяти в байтах; по умолчанию `0` (без фиксированного лимита). [Общие настройки](general.md)

### `memory-safety-margin`

Запас безопасности в байтах; по умолчанию `0`. [Общие настройки](general.md)

### `memory-report-only`

Режим только отчётности; по умолчанию `false`. [Общие настройки](general.md)


[general]: ./general.md
[inbound]: ./inbound/index.md
[proxy-group]: ./proxy-groups/index.md
[proxie]: ./proxies/index.md
[rule]: ./rules/index.md
[dns]: ./dns/index.md
[mitm]: ./mitm/index.md
[mesh]: ./mesh/index.md
