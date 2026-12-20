# Inbound and Process Rules

### DST-PORT

Matches the target port that the request is going to access. It can be written as a single port, a `start-end` range, or multiple ports or ranges joined with `/`, for example `80/443` and `1000-2000`.

### SRC-PORT

Matches the client port that initiates the request.

### IN-PORT

Matches the [inbound port](../inbound/listeners/index.md#port) listened on when the request enters.

### IN-TYPE

Matches which [inbound type](../inbound/listeners/index.md#type) the request comes from. Multiple types can be separated with `/`.

Allowed values: `HTTP`, `HTTPS`, `SOCKS`, `SOCKS4`, `SOCKS5`, `SHADOWSOCKS`, `SNELL`, `VMESS`, `VLESS`, `REDIR`, `TPROXY`, `TROJAN`, `TUNNEL`, `TUN`, `TUIC`, `HYSTERIA2`, `ANYTLS`, `MIERU`, `SUDOKU`, `TRUSTTUNNEL`, `SHADOWQUIC`, `INNER`. `SOCKS` matches both `SOCKS4` and `SOCKS5`.

### IN-USER

Matches the username used for authentication of the [inbound](../inbound/listeners/index.md); multiple names can be separated with `/`.

### IN-NAME

Matches the [inbound name](../inbound/listeners/index.md#name); multiple names can be separated with `/`.

### REMATCH-NAME

Matches the name written by the [`rematch`](../proxies/rematch.md) outbound; case-sensitive, and multiple values can be separated with `/`.

### PROCESS-PATH

Compares by complete process path, case-insensitively.

### PROCESS-PATH-WILDCARD

Compares by wildcard pattern of the process path, case-insensitively: `*` matches zero or more characters and `?` matches one character.

### PROCESS-PATH-REGEX

Matches the process path with a regular expression, case-insensitive by default. The regular expression itself may contain commas; when parsing, the content after the last comma is taken as the target.

The expression matches with Rust `regex` semantics; `.NET`-only syntax (such as `(?n)` or `\cA`) is not supported, and such a pattern fails profile loading.

### PROCESS-NAME

Compares by process name, case-insensitively. On the Android platform it can match application package names.

### PROCESS-NAME-WILDCARD

Compares by wildcard pattern of the process name, case-insensitively; on Android it can likewise match package names. `*` matches zero or more characters and `?` matches one character.

### PROCESS-NAME-REGEX

Matches the process name with a regular expression, case-insensitive by default; on Android it can likewise be used for package names. Commas may appear in the regular expression, and the target is taken from the field after the last comma.

The expression matches with Rust `regex` semantics; `.NET`-only syntax (such as `(?n)` or `\cA`) is not supported, and such a pattern fails profile loading.

### UID

Matches a Linux user ID. A single ID, a `start-end` range, or multiple IDs and ranges separated by `/` can be written, for example `1000-1999`. When UID is `0`, this rule does not match.

### NETWORK

Matches the network type; the value is `tcp` or `udp`.

### DSCP

Matches the DSCP mark of IP packets, with values 0–63; a single value, a `start-end` range, or multiple values and ranges separated by `/` can be written. Only the TProxy UDP inbound reads DSCP from raw packets; for other inbounds the value is 0.
