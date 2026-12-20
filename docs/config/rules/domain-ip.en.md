# Domain and IP Rules

### DOMAIN

Matches when the domain in the rule is exactly the same as the requested domain.

### DOMAIN-SUFFIX

Matches by domain suffix; the scope includes the suffix domain itself and its subdomains.

For example, the condition `google.com` matches `www.google.com`, `mail.google.com`, and `google.com`, but not `content-google.com`.

### DOMAIN-KEYWORD

Checks whether the domain contains the given keyword.

### DOMAIN-WILDCARD

Matches using a wildcard pattern, supporting `*` (zero or more characters) and `?` (exactly one character).

Here `*` can cross `.`, unlike the wildcard rules for `domain` entries in rule collections that are limited to one label.

### DOMAIN-REGEX

Matches domains with a regular expression, case-insensitive by default. Commas can appear inside the regular expression; when parsing, the field after the last comma is taken as the target.

The expression matches with Rust `regex` semantics; `.NET`-only syntax (such as the `(?n)` option or a `\cA` control-character escape) is not supported, and such a pattern fails profile loading.

### GEOSITE

Queries the domains contained in a category of the GeoSite data, for example `GEOSITE,youtube,PROXY`.

Prefixing the category with `!` means negation, for example `GEOSITE,!cn,PROXY`. After the category, `@attribute` can be used to match only records carrying a specific attribute, for example `GEOSITE,google@ads,PROXY`; when multiple `@attribute` are written consecutively, the entry must have all of these attributes at the same time.

### IP-CIDR

Matches whether the target IP falls within the given network range; both IPv4 and IPv6 ranges are supported.

### IP-CIDR6

`IP-CIDR6` behaves the same as `IP-CIDR` and likewise accepts IPv4 and IPv6 ranges; it is only an alias of `IP-CIDR`.

### IP-SUFFIX

Matches the target IP by the specified number of trailing bits of the address, written as the address plus `/bits`; both IPv4 and IPv6 are supported.

### IP-ASN

Matches the target IP by ASN, with data from `ASN.mmdb`; when that file has not yet been loaded, this rule does not match, and even placing it inside `NOT` does not turn it into a match.

### GEOIP

Matches the target IP by country code, with data from mmdb. Prefixing the code with `!` reverses the result, such as `GEOIP,!CN,PROXY`; `LAN` is used to match LAN addresses.

### SRC-GEOIP

Matches the source IP by country code; `!` negation and `LAN` are likewise supported.

### SRC-IP-ASN

Matches the source IP by ASN and likewise depends on `ASN.mmdb`; when the file has not finished loading, it does not match.

### SRC-IP-CIDR

Matches whether the source IP is within the given network range.

### SRC-IP-SUFFIX

Matches the source IP address by the number of trailing bits.
