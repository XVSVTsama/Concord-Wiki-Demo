---
description: "Concord routing rules: rules, matching order, all rule types and modifiers, and built-in policies."
---

# Routing rules

All rules are placed in the `rules` list; the basic structure of each line is `type,condition,target[,additional-parameters]`.

The target can be a node name, a proxy group name, or a [built-in policy](#内置策略) name; rule types are case-insensitive. `MATCH` requires no condition and is written `MATCH,target`.

```{.yaml linenums="1"}
rules:
- DOMAIN,ad.com,REJECT
- DOMAIN-SUFFIX,google.com,auto
- DOMAIN-KEYWORD,google,auto
- DOMAIN-WILDCARD,*.google.com,auto
- DOMAIN-REGEX,^abc.*com,PROXY
- GEOSITE,youtube,PROXY

- IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
- IP-CIDR6,2620:0:2d0:200::7/32,auto
- IP-SUFFIX,8.8.8.8/24,PROXY
- IP-ASN,13335,DIRECT
- GEOIP,CN,DIRECT

- SRC-GEOIP,cn,DIRECT
- SRC-IP-ASN,9808,DIRECT
- SRC-IP-CIDR,192.168.1.201/32,DIRECT
- SRC-IP-SUFFIX,192.168.1.201/8,DIRECT

- DST-PORT,80,DIRECT
- SRC-PORT,7777,DIRECT

- IN-PORT,7890,PROXY
- IN-TYPE,SOCKS/HTTP,PROXY
- IN-USER,user1,PROXY
- IN-NAME,ss,PROXY
- REMATCH-NAME,rematch1,PROXY

- PROCESS-PATH,/usr/bin/wget,PROXY
- PROCESS-PATH,C:\Program Files\Google\Chrome\Application\chrome.exe,PROXY
- PROCESS-PATH-WILDCARD,/usr/*/wget,PROXY
- PROCESS-PATH-REGEX,.*bin/wget,PROXY
- PROCESS-PATH-REGEX,(?i).*Application\\chrome.*,PROXY

- PROCESS-NAME,curl,PROXY
- PROCESS-NAME,chrome.exe,PROXY
- PROCESS-NAME,com.termux,PROXY
- PROCESS-NAME-WILDCARD,*telegram*,PROXY
- PROCESS-NAME-REGEX,curl$,PROXY
- PROCESS-NAME-REGEX,(?i)Telegram,PROXY
- PROCESS-NAME-REGEX,.*telegram.*,PROXY
- UID,1001,DIRECT

- NETWORK,udp,DIRECT
- DSCP,4,DIRECT

- URL-REGEX,"^https://example\.com/ads/",REJECT-TINYGIF
- USER-AGENT,*HttpDNS*,REJECT
- SCRIPT,ad-check,REJECT

- RULE-SET,providername,proxy
- AND,((DOMAIN,baidu.com),(NETWORK,UDP)),DIRECT
- OR,((NETWORK,UDP),(DOMAIN,baidu.com)),REJECT
- NOT,((DOMAIN,baidu.com)),PROXY
- SUB-RULE,(NETWORK,tcp),sub-rule

- MATCH,auto
```

## Priority

Rules are strictly tried from top to bottom in list order; the first match takes priority.

If the matched target cannot handle the current request (for example, a UDP request selects an outbound that does not support UDP), matching skips this rule and continues trying later rules.

When no rule matches, `DIRECT` is used by default.


- [Domain and IP Rules](./domain-ip.md)
- [Inbound and Process Rules](./inbound-process.md)
- [HTTP and Logic Rules](./http-logic.md)

### RULE-SET

Use `RULE-SET` to reference a named rule collection; the collection itself must be declared in [rule-providers](../rule-providers/index.md).


## Built-in policies {#内置策略}

The following names can be used directly as rule targets without being defined in the configuration; see [built-in outbounds](../proxies/built-in.md) for behavior: `DIRECT`, `REJECT`, `REJECT-DROP`, `PASS`, `PASS-RULE`, `COMPATIBLE`, `GLOBAL`, and the `REJECT` variants `REJECT-NO-DROP`, `REJECT-TINYGIF`, `REJECT-IMG`, `REJECT-DICT`, `REJECT-ARRAY`, `REJECT-200`, `REJECT-VIDEO`. After `mesh.tailscale` is enabled, `TAILSCALE` can also be used.

`PASS` makes the current rule ineffective and directly continues matching the next rule; if it appears in a sub-rule, it exits the sub-rule. `PASS-RULE` in a sub-rule skips only the current entry and then tries subsequent entries in the sub-rule; when encountered in main rules, it is ultimately handled as `REJECT`.

Each `REJECT` variant rejects connections just like `REJECT` and retains its own name in the connection chain. The specific responses listed below are returned only when the MITM engine routes requests one by one; ordinary connections send no response, and reads immediately get EOF. `REJECT-DROP` is not one of these variants: ordinary TCP connections stay silent for 60 seconds before ending, MITM per-request routing drops them directly, and it likewise retains its own name in the connection chain.

#### REJECT

Under MITM per-request routing, returns an empty response with status code 404.

#### REJECT-NO-DROP

Like `REJECT`, returns an empty 404 response under MITM per-request routing.

#### REJECT-TINYGIF

Under MITM per-request routing, returns GIF content with status code 200 and type `image/gif`.

#### REJECT-IMG

Equivalent to `REJECT-TINYGIF`; under MITM per-request routing, returns a GIF with status 200 and `image/gif`.

#### REJECT-DICT

Under MITM per-request routing, returns status code 200, type `application/json`, with body `{}`.

#### REJECT-ARRAY

Under MITM per-request routing, returns status code 200, type `application/json`, with body `[]`.

#### REJECT-200

Under MITM per-request routing, returns an empty response with status code 200.

#### REJECT-VIDEO

Like `REJECT-200`, returns an empty 200 response under MITM per-request routing.

#### REJECT-DROP

Returns no response at all: ordinary TCP connections hang silently for 60 seconds and then end, and MITM per-request routing drops them directly.

## Additional parameters

Additional parameters follow the target and are likewise separated by commas.

### no-resolve

Used for rules related to the target IP (such as `IP-CIDR`, `GEOIP`, `IP-ASN`, `RULE-SET`).

By default, such rules first resolve the domain to obtain the target IP; with `no-resolve`, no resolution is initiated for this rule.

If earlier rules have already triggered resolution and obtained an address, rules with `no-resolve` still use this known address for matching.

### src

Likewise for target-IP rules. With it, matching compares the source IP instead of the target IP, and the target domain is not resolved for matching.

### extended-matching

Available on the four rule types `DOMAIN`, `DOMAIN-SUFFIX`, `DOMAIN-KEYWORD`, and `DOMAIN-WILDCARD`.

Besides the target domain, the match scope also includes the name used when actually dialing and the name sniffed from traffic; sniffing out an SNI requires the sniffing feature to be enabled first. When the MITM engine routes requests one by one, the `Host` in request headers also participates in matching. A match on any one of these names counts.

### requires-resolve

Used for `SCRIPT` rules: the hostname is resolved first, and all obtained addresses are passed to the script; see [SCRIPT](./http-logic.md#script) for details.