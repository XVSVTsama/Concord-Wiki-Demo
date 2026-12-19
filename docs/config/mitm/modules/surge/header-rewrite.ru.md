# Перезапись заголовков {#header-rewrite}

`[Header Rewrite]` изменяет HTTP-заголовки перед пересылкой запроса или перед возвратом ответа.

```text
[Header Rewrite]
http-request ^http://example.com header-add DNT 1
http-request ^http://example.com header-del Cookie
http-request ^http://example.com header-replace User-Agent Unknown
http-response ^http://example.com header-replace-regex Date 2022 2023
```

Обычно строка состоит из направления, регулярного выражения URL, действия, имени поля и параметров (у `header-text-replace` вместо имени поля идут шаблон и замена). Направление можно опустить, тогда используется `http-request`. Для HTTPS сначала нужен MITM соответствующего хоста.

## Действия {#actions}

| Действие | Действие над заголовком |
| --- | --- |
| `header-add` | Добавить ещё одну строку заголовка, даже если поле уже есть |
| `header-del` | Удалить это поле |
| `header-replace` | Заменить значение поля; если поля нет — ничего не делать |
| `header-replace-regex` | Заменить значение поля по регулярному выражению и шаблону; если поля нет — ничего не делать |
| `header-text-replace` | Регулярно заменить весь текст заголовков запроса или ответа (включая строку запроса или строку состояния); можно изменить метод, путь или код состояния, но не Host |

```text
[Header Rewrite]
^http://example.com header-del DNT
^http://example.com header-add DNT 1
```

Для правила «заменить, если есть, иначе добавить» можно подряд использовать `header-del` и `header-add`, как в примере. `Content-Length` или `Transfer-Encoding` отклоняются уже при разборе, строка не действует; не меняйте перезаписью границы сообщения.
