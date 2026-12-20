---
description: "Concord configuration recipes: combine a source profile, a script and JSON Pointer patches into the final profile with compose."
---

# Configuration Recipes

A configuration recipe (`compose`) takes a source profile you do not edit directly (such as a subscription file), runs an optional script and applies patches in order, and produces the final profile handed to the core.

A YAML file whose only top-level key is `compose` is a recipe; `concord run -c` runs the profile it makes. For example:

```{.yaml linenums="1"}
compose:
  source:
    path: subscription.yaml   # relative paths are read from the recipe file's directory
    inbounds: false           # the source opens no port, listener, tunnel or DNS service of its own
    system: false             # the source turns on no iptables, writes no system clock and adds no trusted certificates
  script: rename.js
  providers: providers/subscription
  patch:
    - { op: replace, path: /mode, value: rule }
    - { op: merge, path: /dns, value: { ipv6: false, nameserver: [223.5.5.5] } }
    - { op: prepend, path: /rules, value: ["DOMAIN-SUFFIX,example.com,DIRECT"] }
```

A recipe never overwrites the source file it reads.

## File Structure

`compose` must be the only top-level key of a recipe file; putting `compose` beside other keys in the same file is refused. Relative paths inside a recipe are read from the recipe file's directory; a recipe sent over the control connection reads relative paths from the home directory.

## source

The source profile and what it may set. The restriction applies both to the source as written and to the output of the script.

### source.path

Required; the path of the source profile. An empty source fails the recipe.

### source.inbounds

Default `true`. When `false`, what would accept connections is turned off in the source: `port`, `socks-port`, `mixed-port`, `redir-port`, `tproxy-port`, `listeners`, `tunnels`, `ss-config`, `vmess-config`, `tuic-server`, the Tailscale inbound and `dns.listen`. What the patch sets later is yours and stays.

### source.system

Default `true`. When `false`, `iptables` and `ntp.write-to-system` are turned off and `tls.custom-certificates` is dropped. What the patch sets later also stays.

## script

Optional; a script run over the source. The script provides `main(config)`, whose argument is the source as JSON (`rules` is a list, and sections the source omitted are empty); the return value is the new profile, and returning nothing keeps the source. The script has `console` only and no file or network access; its result is held to the source's rules again.

## providers

Optional directory path. When set, every proxy provider and rule provider the source reads from a URL or a file gets a file of its own in that directory, so the source cannot choose where the core writes.

## patch

A list of patch entries applied in order. Each entry names its place with a JSON Pointer (RFC 6901): for example, `/dns/nameserver-policy/+.lan`, with `/` in a key written as `~1`, `~` as `~0`, and the first list item as `/proxies/0`. The empty pointer is the whole profile, which only `replace` and `merge` take. A list index is a number without leading zeros that names an item already there; `-`, which RFC 6902 reads as the end of a list, is not taken — use `append`.

| `op` | Does |
|---|---|
| `replace` | sets the value, making the mappings on the way |
| `merge` | takes a mapping and merges it as RFC 7386 does: `null` removes a key, a mapping merges, anything else replaces, an outbound reference included |
| `delete` | removes the value; a missing one is left alone |
| `prepend`, `append` | adds the items of `value` before or after those of a list |

Each entry may carry an `if` condition, read against the document as the entries before it left it:

```yaml
    - op: replace
      path: /dns
      value: { enable: true, enhanced-mode: fake-ip, nameserver: [223.5.5.5, "system://"] }
      if: { path: /dns/enable, is-not: true }
```

`if` takes `path` and one of `is` or `is-not`; a path that leads nowhere reads as `null`, and conditions cannot be combined. An outbound reference a patch entry wrote reads as it was written.

### Outbound References

A rule or field a patch writes may refer to outbounds by candidates; references are resolved once the whole patch has run:

```yaml
    - op: prepend
      path: /rules
      value:
        - { rule: "DOMAIN-SUFFIX,video.example", outbound: [Streaming, Proxy], otherwise: match }
    - op: replace
      path: /mesh/tailscale/dialer-proxy
      value: { outbound: [Relay] }
```

`outbound` picks, in order, the first available node, proxy group or built-in outbound that the final profile defines; `TAILSCALE` counts while Tailscale is enabled. `otherwise` names the outbound used when no candidate exists: `match` takes the target of the source's last `MATCH` rule (or `DIRECT` without one); with no `otherwise`, the rule or key is dropped. A reference may stand only as the value of a key or as an item of `/rules`, never inside another list. Only a value a patch entry writes is read as a reference; a mapping in the source or a script's output that looks the same is an ordinary value. An entry may merge into a reference or edit a path below it, such as `/rules/0/outbound/0`. After each entry, the place it edited is a reference when it is whole: a `/rules` item with `rule` and a non-empty `outbound`, or a key's value with a non-empty `outbound`; a place left with `otherwise` but no `outbound`, or a `/rules` item with `outbound` but no `rule`, fails the patch at that entry.

## host-effects

Default `true`. When `false`, the profile turns off the TUN, the external controller, `listeners`, `tunnels`, `ss-config`, `vmess-config`, `tuic-server`, the Tailscale inbound, `iptables`, `ntp.write-to-system` and `dns.listen`, whoever set them. The plain proxy ports stay, as do the certificates `tls` trusts (`source.system: false` drops a source's). This is the safe mode for a profile that broke the device's network.

## Command Line and Host

- `concord run -c <recipe>`: runs the profile the recipe makes.
- `concord run --compose <file>`: sets a recipe file's fields over the one `-c` names; when `-c` names a profile, it is the source.
- `concord -t -c <recipe>`: checks what a recipe makes; with `--document` it also prints the profile it makes and its `digest`, and a generated profile that does not load fails at the step at fault.

When a recipe makes nothing, or a profile it makes does not load, the error names the step and place at fault; on a reload the running configuration stays, and at start the core runs the built-in default, which the controller can replace. A host sets a recipe with `config.apply` and changes part of it with `config.compose`: a field it gives replaces the one in force, and the patch is replaced as a whole list. A recipe set that way stays in force over the file and `--compose` when SIGHUP reads them again. What a recipe turned off and the references it dropped do not stay in force for a later apply; `profile.preview` shows what a recipe makes without applying it.
