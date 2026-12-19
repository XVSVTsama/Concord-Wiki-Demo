# HTTP and Logic Rules

### URL-REGEX {#url-regex}

Checks the full URL of an HTTP request with a regular expression; a successful match anywhere counts; case-sensitive by default. When parsing, only control-character escapes in the form `\cX` are normalized.

When the condition contains a comma, wrap the whole condition in double quotes, for example `URL-REGEX,"^https://a\.com/(x|y),?z",REJECT`.

The match is based on the request read by the MITM engine. When the request has not yet been read, this rule is in an undetermined state: it does not match, but the matching flow continues onward; even when wrapped in `NOT`, the undetermined state is not treated as a match.

### USER-AGENT {#user-agent}

Matches the `User-Agent` request header of an HTTP request with wildcards, supporting `*` and `?`, case-sensitive.

If the condition contains a comma, likewise wrap the whole condition in double quotes.

While the request has not yet been read by the MITM engine, it is in an undetermined state, like `URL-REGEX`. For connections established through the `CONNECT` method of an HTTP proxy, before the real request is read, the `User-Agent` of the `CONNECT` request itself is used for the decision.

### SCRIPT {#script}

`SCRIPT,script-name,target` delegates the decision of whether it matches to the `rule` script with the same name.

Scripts can be declared in `mitm.script`, or in a module's `[Script]` section in the form `<name> = type=rule,script-path=…`. At runtime the script reads `$request` and returns its result via `$done({matched})`.

Within the same connection, the same script runs at most once; when the MITM engine routes requests one by one, it runs at most once per request. When written inside a logic rule, use `SCRIPT,script-name` without a target.

Scripts run only when `mitm` is enabled; if no corresponding declaration is found, the rule never matches. If the script does not exist, throws an exception, times out, or returns something other than a boolean, it is likewise treated as not matching.

With `requires-resolve`, the hostname is resolved first, and all discovered addresses are passed to the script via `dnsResult`, for example `SCRIPT,ad-check,REJECT,requires-resolve`.

### Logic rules

`LOGIC_TYPE,((payload1),(payload2)),Proxy`

Here *payload1* and *payload2* are complete rule conditions, including the rule type and parameters, for example `DOMAIN,google.com`. Logic rules can nest inside each other; `NOT` accepts only one sub-rule, and `MATCH` and `SUB-RULE` cannot be written inside a logic rule.

### SUB-RULE

Transfers to the corresponding [sub-rule](../sub-rule.md) to continue matching; only one condition can be written inside the parentheses.

### MATCH

Matches all requests unconditionally.