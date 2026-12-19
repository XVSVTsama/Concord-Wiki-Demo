# Remote rule sets {#remote-rule}

A plugin rule's policy name may be `DIRECT`, the `REJECT` family or any name; when omitted the policy defaults to `DIRECT`, and named policies are mapped through `module-policy`, falling back to the outbound of the same name when unmapped. The URL rule-set parameters below are the input format accepted by the Concord module.

### URL {#url}

```text
https://cdn.test/rules.txt,Proxy,tag=Example
```

The URL is the rule set address and is required.

### policy {#policy}

```text
https://cdn.test/rules.txt,policy=Proxy
https://cdn.test/rules.txt,Proxy
https://cdn.test/rules.txt
https://cdn.test/rules.txt,Proxy,policy=DIRECT
```

`policy` is the policy of the remote rule set, its value is a policy name, and a match inside the set uses that policy; the positional form holds only in the first segment after the URL, `policy=` can be written in any segment after the URL and written after the positional form its value prevails, and omitted the policy is `DIRECT`.

### tag {#tag}

```text
https://cdn.test/rules.txt,Proxy,tag=Example
```

`tag` is ignored; the remote rule set's name is generated as a hash of the URL. Its order relative to `policy` and `enabled` is unrestricted.

### enabled {#enabled}

```text
https://cdn.test/rules.txt,Proxy,enabled=false
https://cdn.test/rules.txt,Proxy,ENABLED=FALSE
```

`enabled` decides whether the line is enabled; an `enabled=false` line is not enabled and the rule set does not enter the rules, and omitted the line is enabled. The name and `false` are case-insensitive.
