# 覆写参数 {#arguments}

`arguments` 用于为覆写声明可填写的参数。参数只在当前覆写中生效，不会写入最终配置；正文中用 `${args.<参数名>}` 引用，声明顺序就是表单显示顺序：

```yaml
arguments:
  region:
    type: select
    title: Region
    default: HK
    options:
      - value: HK
        label: Hong Kong
      - JP
  retries:
    type: input
    value-type: integer
    default: 3
  verbose:
    type: switch
```

## type {#type}

```yaml
    type: select
```

取值为 `input`、`select` 或 `switch`，省略时为 `input`。`input` 是输入框，`select` 是单选列表，`switch` 是开关；开关值为布尔值。

## title {#title}

```yaml
    title: Region
```

类型：字符串，省略时为空；该参数的标题，与参数名相互独立，引用处写的是参数名，`title` 不参与 `${args.<名>}` 的匹配。

## description {#description}

```yaml
    description: 地区
```

类型：字符串，省略时为空；不改变参数值，也不参与引用匹配。

## default {#default}

```yaml
    default: HK
```

类型：任意标量（字符串、数字、布尔），省略时为空、`type: switch` 时为 `false`；未选定值时该参数的值，选定值存在时以选定值为准。

## options {#options}

```yaml
    options:
      - value: HK
        label: Hong Kong
      - JP
```

类型：列表，省略时为空；给出 `type: select` 的选项、顺序即选项顺序，每项写标量或 `{value, label}`；映射项只读取 `value`，`label` 不保留为选项值。选项全为整数时参数值为数字，整串引用处为数字类型。

## value-type {#value-type}

```yaml
    value-type: integer
```

取值：`integer`，省略时参数值按字符串（`options` 全为整数的 `select` 除外）；`value-type: integer` 使该参数的值接受 JSON Number，整串引用处最终为数字、串内引用处为数字的文本，不校验是否为整数。

## ${args.region} {#args-fill}

`${args.<名>}` 只能出现在覆写正文的值中，不能出现在键名、展示字段或参数声明中。引用会递归填充映射和列表中的字符串；用户填写的内容不会再次展开：

```yaml
http:
  script:
    - match: ^https://api\.example\.com/
      name: clean
      type: response
      timeout: "${args.retries}"
      argument: "region=${args.region}"
```

### 整串引用 {#args-whole-string}

```yaml
      timeout: "${args.retries}"
```

字符串只有一个引用时保留参数类型：开关为布尔、整数参数为数字，其余为字符串。

### 串内引用 {#args-in-string}

```yaml
      argument: "region=${args.region}"
```

该处为值的文本。

### `${args.region|json}` {#args-json}

```yaml
      argument: "${args.region|json}"
```

`|json` 将值编码为 JSON：字符串带引号并转义特殊字符，布尔和数字按 JSON 原样输出，适合拼入脚本的 JSON 参数。

### `$${args.region}` {#args-escaped}

```yaml
      argument: "$${args.region}"
```

最终为字面文本 `${args.region}`。

### `${args.undeclared}` {#args-undeclared}

```yaml
      argument: "${args.undeclared}"
```

未声明的引用最终仍为该引用文本。

## YAML 锚点与合并键 {#yaml-anchors}

别名（`*名`）处最终为锚点（`&名`）处的内容；合并键（`<<`）把被合并映射的键带入当前映射，其值是映射或映射列表：

```yaml
http:
  script:
    - &clean
      name: clean
      type: response
      match: ^https://api\.example\.com/
    - <<: *clean
      name: clean-copy
```

上例第二项最终为 `name: clean-copy` 加锚点的 `type` 与 `match`；同名键取显式写的值，值为映射列表时取靠前映射的值。
