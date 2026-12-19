---
description: "Concord MITM script runtime API: $request, $response, $done, and global objects."
---

# Runtime API {#runtime}

Global variables set in one run do not appear in the next run.

## $done {#runtime-done}

`$done(...)` gives the result and ends the run.

## return {#runtime-return}

`return` may be written at the top level of a script.

- [Request and response objects](runtime-request-response.md)
- [$done](runtime-done.md)
- [Global Objects](runtime-globals.md)
- [Quantumult X compatibility objects](runtime-quantumult-x.md)
