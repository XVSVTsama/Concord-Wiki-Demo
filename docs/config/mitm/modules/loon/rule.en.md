# Rules {#rule-remote-rule}

Loon rules choose the policy for requests. A policy name may be `DIRECT`, the `REJECT` family or any name; when omitted the policy defaults to `DIRECT`, and named policies are mapped through `module-policy`, falling back to the outbound of the same name when unmapped. Plugin rules sit before the configuration's own rules and match in list order; a domain target matches domain rules first, and only if none match does it resolve DNS and match IP rules.

### DOMAIN-SUFFIX,example.com,no-resolve {#payload-form}

```text
DOMAIN-SUFFIX,example.com,no-resolve
DOMAIN-SUFFIX,example.com
```

The third segment holds an option or is left empty.

### https://cdn.test/rules.txt,Proxy {#url-form}

```text
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
```

References a remote rule set; `tag` on the same line has no effect.

### DIRECT {#direct}

```text
DOMAIN-SUFFIX,example.com
https://cdn.test/rules.txt
```

With the policy omitted, the policy is `DIRECT`.

### update-interval {#update-interval}

```text
https://cdn.test/rules.txt,Proxy,update-interval=86400
https://cdn.test/rules.txt,Proxy,update-interval=-1
https://cdn.test/rules.txt,Proxy,no-resolve
```

`update-interval` is the update interval in seconds; a negative value means no update, and omitted it is the host default. `no-resolve` on the same line means a match does not trigger DNS resolution.
