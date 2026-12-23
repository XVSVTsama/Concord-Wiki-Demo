# Процесс разрешения

## Процесс

<div class="dns-flow" role="group" aria-label="Процесс разрешения DNS">
<div class="flow-row flow-row-start"><div class="flow-main"><span class="flow-node flow-start">DNS-запрос</span></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">use-hosts и IN-запрос A/AAAA/CNAME совпал с hosts?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Ответ из hosts</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Режим fake-ip и не отфильтрован fake-ip-filter?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Выделить fake-ip и ответить</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Есть в кеше?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Вернуть результат</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Совпал nameserver-policy?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Через policy <span class="flow-sep" aria-hidden="true">→</span> вернуть результат</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Настроен fallback, и IN-домен A/AAAA/CNAME совпал с fallback-filter geosite/domain?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Только fallback <span class="flow-sep" aria-hidden="true">→</span> вернуть результат</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-action">Запрос через nameserver</div></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">nameserver не ответил, не вернул IP или любой IP попал под fallback-filter geoip/ipcidr?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">да</span><div class="flow-node flow-answer">Взять результат fallback <span class="flow-sep" aria-hidden="true">→</span> вернуть результат</div></div><span class="flow-no" aria-hidden="true">нет</span></div>
<div class="flow-row flow-row-end"><div class="flow-main"><span class="flow-node flow-end">Вернуть результат</span></div></div>
</div>
