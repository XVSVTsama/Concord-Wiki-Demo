# 解析流程

## 流程

<div class="dns-flow" role="group" aria-label="DNS 解析流程">
<div class="flow-row flow-row-start"><div class="flow-main"><span class="flow-node flow-start">DNS 查询</span></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">use-hosts 且 IN 类 A/AAAA/CNAME 查询命中 hosts？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">以 hosts 结果应答</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">fake-ip 模式且未被 fake-ip-filter 过滤？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">分配 fake-ip 应答</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">缓存命中？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">返回结果</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">命中 nameserver-policy？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">按 policy 查询 <span class="flow-sep" aria-hidden="true">→</span> 返回结果</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">配置 fallback 且 IN 类 A/AAAA/CNAME 域名命中 fallback-filter 的 geosite/domain？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">只查 fallback <span class="flow-sep" aria-hidden="true">→</span> 返回结果</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-action">使用 nameserver 查询</div></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">nameserver 失败、无 IP，或任一 IP 触发 fallback-filter 的 geoip/ipcidr？</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">是</span><div class="flow-node flow-answer">采用 fallback 结果 <span class="flow-sep" aria-hidden="true">→</span> 返回结果</div></div><span class="flow-no" aria-hidden="true">否</span></div>
<div class="flow-row flow-row-end"><div class="flow-main"><span class="flow-node flow-end">返回结果</span></div></div>
</div>
