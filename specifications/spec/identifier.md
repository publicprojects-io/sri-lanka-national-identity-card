---
title: "Identifier: National Identity Card Number (NIC) (Sri Lanka)"
identifier: sri-lanka-national-identity-card
version: 0.1.1
status: accepted
---

# Identifier: National Identity Card Number (NIC) (Sri Lanka)

| | |
|---|---|
| Country | Sri Lanka |
| Country (native) | ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai) |
| ISO 3166 code | `LK` |
| Identifier | National Identity Card Number (NIC) |
| Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Structure`, `Length`, `Date` |

## Description

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Where it is found

Printed on the National Identity Card issued by the Department for Registration of Persons, and asked for by banks, employers and state services.

## Validation is not verification

A value that passes `validate` is well formed. Only the issuing authority can say whether it was
issued, whether it is current, and to whom it belongs.

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` components, whose documented format
  and validator the family follows.
- The reference implementation, the Rust crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust).
