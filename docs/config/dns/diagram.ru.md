# Процесс разрешения

## Пример конфигурации

```{.yaml linenums="1"}
dns:
  enable: true
  enhanced-mode: fake-ip
  nameserver:
    - https://doh.pub/dns-query
  fallback:
    - https://8.8.8.8/dns-query
  direct-nameserver:
    - system
  proxy-server-nameserver:
    - https://doh.pub/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://doh.pub/dns-query
      - https://dns.alidns.com/dns-query
  fallback-filter:
    geoip: true
    geoip-code: CN
    geosite:
      - gfw
    ipcidr:
      - 240.0.0.0/4
    domain:
      - '+.google.com'
      - '+.facebook.com'
      - '+.youtube.com'

rules:
- DOMAIN-SUFFIX,google.com,PROXY
- GEOIP,CN,DIRECT
- MATCH,PROXY
```

## Процесс

!!! note ""
    Здесь описана только работа DNS-модуля.

```mermaid
flowchart TD
  Rule[Сопоставление правил]
  Domain[Совпало доменное правило]
  NeedIP[Нужен IP назначения]
  Resolve[Разрешение домена]
  Policy[Совпал nameserver-policy]
  FallbackGate[IN-запрос A/AAAA/CNAME<br/>и задан fallback]
  FallbackDomain[Домен совпал с fallback-filter<br/>geosite/domain]
  FallbackOnly[Запрос только к fallback]
  Concurrent[Запрос к nameserver и fallback]
  Filter[Выбор по fallback-filter]
  NameServer[Запрос к nameserver]
  GetIP[Получен IP]
  DirectNS[Разрешение через direct-nameserver]
  ProxyServer[Разрешение домена прокси-сервера]
  Proxy[Передать домен прокси]
  Direct[Прямое подключение по IP]

  Rule --> Domain
  Rule --> NeedIP
  NeedIP --> Resolve
  Domain -- Прямой выход без direct-nameserver --> Resolve
  Domain -- Прямой выход с direct-nameserver --> DirectNS
  Domain -- Выход через прокси --> ProxyServer
  Resolve -- nameserver-policy задан --> Policy
  Policy -- Совпало --> GetIP
  Policy -- Нет совпадения --> FallbackGate
  Resolve -- nameserver-policy не задан --> FallbackGate
  FallbackGate -- Нет --> NameServer
  NameServer --> GetIP
  FallbackGate -- Да --> FallbackDomain
  FallbackDomain -- Да --> FallbackOnly
  FallbackOnly --> GetIP
  FallbackDomain -- Нет --> Concurrent
  Concurrent --> Filter
  Filter --> GetIP
  GetIP -- Прямой выход с direct-nameserver --> DirectNS
  GetIP -- Прямой выход без direct-nameserver --> Direct
  GetIP -- Выход через прокси --> ProxyServer
  DirectNS --> Direct
  ProxyServer -- proxy-server-nameserver / основная группа --> Proxy
```
