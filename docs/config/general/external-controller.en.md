# External Controller

## external-controller

Configures the external control service used to control the Concord kernel through a RESTful API.

Standalone runs read the fields in this section from the configuration file; applications embedding Concord set these values themselves, and the corresponding fields in the configuration file are ignored.

API listen address; default empty, meaning no listener is opened.

```{.yaml linenums="1"}
external-controller: 127.0.0.1:9090
```

### secret

API access secret; default empty. Requests must send the secret in the `Authorization: Bearer <secret>` header.

```{.yaml linenums="1"}
secret: ""
```

### external-controller-cors

CORS configuration for API requests.

`allow-origins` specifies the browser origins allowed to call the API; default `['*']`, and an empty list is likewise treated as `*`. `allow-private-network` controls whether private-network access is allowed; default `true`.

```{.yaml linenums="1"}
external-controller-cors:
  allow-origins:
    - '*'
  allow-private-network: true
```
