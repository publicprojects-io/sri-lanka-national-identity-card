# Spec: National Identity Card Number (NIC) (Sri Lanka) — C

- **Package**: `sri-lanka-national-identity-card-with-c`
- **Source**: [`src/sri_lanka_national_identity_card.c`](../src/sri_lanka_national_identity_card.c)
- **Status**: implemented
- **Twin**: the Rust crate `sri-lanka-national-identity-card`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `sri-lanka-national-identity-card` components and validator; [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Sri Lanka (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)) |
| ISO 3166 code | `LK` |
| Identifier | National Identity Card Number (NIC) |
| Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
| Check digit | none published |

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

Where a person finds it: Printed on the National Identity Card issued by the Department for Registration of Persons, and asked for by banks, employers and state services.

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Normalization

### `size_t sri_lanka_national_identity_card_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `742192757V` | `742192757V` |

## Contract

### `sri_lanka_national_identity_card_result sri_lanka_national_identity_card_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.
- The rules are tried in this order and the first broken is returned:

1. `SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH`: too few or too many characters once separators are removed.
4. `SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE`: the embedded date of birth is not a real calendar date.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK`, `Err(Error::K)` ↔ `SRI_LANKA_NATIONAL_IDENTITY_CARD_K`).

- `sri_lanka_national_identity_card_validate` returns `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK` (zero) or exactly one of the five error kinds; `NULL` gives `SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS`.
- `sri_lanka_national_identity_card_is_valid(x)` is true exactly when `sri_lanka_national_identity_card_validate(x)` is `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK`.
- `sri_lanka_national_identity_card_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `sri_lanka_national_identity_card_parse(x, &v)` returns what `sri_lanka_national_identity_card_validate(x)` returns; on `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `sri_lanka_national_identity_card_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH` | `the wrong number of characters` | yes |
| `SRI_LANKA_NATIONAL_IDENTITY_CARD_CHECKSUM` | `the check digit or check letter does not match` | no |
| `SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE` | `an embedded date that is not a real calendar date` | yes |
| `SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `742192757V` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK` |
| `197419202757` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_OK` |
| `743992757V` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE` |
| `742192757Q` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE` |
| `742192757` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH` |
| `§42192757V` | `SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/sri_lanka_national_identity_card.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` component documentation.
