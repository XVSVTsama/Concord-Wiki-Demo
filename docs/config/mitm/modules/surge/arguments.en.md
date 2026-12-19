# Arguments {#arguments}

Concord modules can declare substitutable parameters with `#!arguments` and reference them in any section with `{{{name}}}`.

```text
#!arguments=host:api.example.com,on:true
[Rule]
DOMAIN-SUFFIX,{{{host}}},Proxy
[MITM]
hostname = {{{host}}}
```

## Declaration format {#declaration}

```text
#!arguments=name
#!arguments=name:default value
#!arguments=first:one,second:"two, two"
```

With only a name the default is the empty string; the text after the colon is the default. Double quotes let the default contain commas, and the outer quotes are not included when written into a reference. Spaces around the name and the default are removed.

When the default is exactly `true` or `false`, the parameter is declared as a switch parameter; any other default is treated as text. A value passed in the module configuration's arguments overrides the default and is substituted as text.

## Reference parameters {#argument-reference}

```text
#!arguments=host:api.example.com
[General]
always-real-ip = {{{host}}}
[Rule]
DOMAIN-SUFFIX,{{{host}}},Proxy
```

Placeholders match by their literal name, case-sensitively. An undeclared placeholder stays literal; repeated references to one parameter use the same final value. When a parameter is declared repeatedly, the first declaration's default is used.
