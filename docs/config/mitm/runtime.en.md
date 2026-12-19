---
description: "Concord MITM script runtime API: $request, $response, $done, and global objects."
---

# Runtime API {#runtime}

Global variables set in one run do not appear in the next run.

## $done {#runtime-done}

`$done(...)` gives the result and ends the run.

## return {#runtime-return}

`return` may be written at the top level of a script.

- [$request and $response](runtime-request-response.md)
- [$done](runtime-done.md)
- [$script / $environment / $argument / console / $persistentStore / $notification.post / $httpClient / $utils.ungzip / URL / TextEncoder / btoa / atob](runtime-globals.md)
- [Quantumult X compatibility objects](runtime-quantumult-x.md)
