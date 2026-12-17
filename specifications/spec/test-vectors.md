---
title: "Test vectors: National Identity Card Number (NIC) (Sri Lanka)"
identifier: sri-lanka-national-identity-card
version: 0.1.1
status: accepted
---

# Test vectors: National Identity Card Number (NIC) (Sri Lanka)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `742192757V` | `Ok` | `742192757V` |
| <a id="tv-2"></a>TV-2 | `197419202757` | `Ok` | `197419202757` |
| <a id="tv-3"></a>TV-3 | `743992757V` | `Date` | `743992757V` |
| <a id="tv-4"></a>TV-4 | `742192757Q` | `Structure` | `742192757Q` |
| <a id="tv-5"></a>TV-5 | `742192757` | `Length` | `742192757` |
| <a id="tv-6"></a>TV-6 | `§42192757V` | `Characters` | `§42192757V` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `742192757V` | `742192757V` |
