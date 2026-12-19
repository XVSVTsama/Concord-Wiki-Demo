# Sub-rules

`sub-rules` defines named rule lists that can be referenced from the main rules with `SUB-RULE`.

Keys are sub-rule names; values are lists of rule strings. The rules use the same syntax as the main rules; see [routing rules](rules/index.md).

```{.yaml linenums="1"}
sub-rules:
  rule1:
    - DOMAIN-SUFFIX,baidu.com,DIRECT
    - MATCH,PROXY
  sub-rule2:
    - IP-CIDR,1.1.1.1/32,REJECT
    - IP-CIDR,8.8.8.8/32,ss1
    - DOMAIN,dns.alidns.com,REJECT

rules:
- SUB-RULE,(DOMAIN-SUFFIX,example.com),rule1
- MATCH,DIRECT
```

## Referencing

In the main rules, write `SUB-RULE,(condition),sub-rule-name`.

When a connection satisfies the condition in parentheses, matching proceeds through the corresponding sub-rule list one by one. The matched rule decides the outbound.

When no rule in the sub-rule list matches, matching returns to the parent rule list and continues.

Multiple conditions can be combined inside the parentheses.

A sub-rule can itself reference other sub-rules with `SUB-RULE`. Sub-rules must not reference each other cyclically; a cycle causes an error when the configuration is loaded.

Referencing a non-existent sub-rule name from the main rules reports an error. If the target name is already occupied by a proxy or proxy group, that rule may be accepted but never matches; nested sub-rules and the `rule` field of `listeners` referencing a non-existent name report an error.

The `rule` field of `listeners` takes a sub-rule name. The `target-sub-rule` field of the rematch outbound falls back to matching the main rules when it cannot find the corresponding sub-rule.

Connections from the corresponding inbound or outbound start matching from that sub-list.
