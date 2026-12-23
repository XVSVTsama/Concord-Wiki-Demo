# Resolution flow

## Flow

<div class="dns-flow" role="group" aria-label="DNS resolution flow">
<div class="flow-row flow-row-start"><div class="flow-main"><span class="flow-node flow-start">DNS query</span></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">use-hosts and IN-class A/AAAA/CNAME query matches hosts?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Answer with hosts result</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">fake-ip mode and not filtered by fake-ip-filter?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Allocate fake-ip answer</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Cache hit?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Return result</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">Matches nameserver-policy?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Query policy servers <span class="flow-sep" aria-hidden="true">→</span> return result</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">fallback configured and IN-class A/AAAA/CNAME domain matches fallback-filter geosite/domain?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Query fallback only <span class="flow-sep" aria-hidden="true">→</span> return result</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-action">Query with nameserver</div></div></div>
<div class="flow-row"><div class="flow-main"><div class="flow-node flow-condition">nameserver fails, returns no IP, or any IP triggers fallback-filter geoip/ipcidr?</div></div><div class="flow-exit"><span class="flow-tag" aria-hidden="true">yes</span><div class="flow-node flow-answer">Use fallback result <span class="flow-sep" aria-hidden="true">→</span> return result</div></div><span class="flow-no" aria-hidden="true">no</span></div>
<div class="flow-row flow-row-end"><div class="flow-main"><span class="flow-node flow-end">Return result</span></div></div>
</div>
