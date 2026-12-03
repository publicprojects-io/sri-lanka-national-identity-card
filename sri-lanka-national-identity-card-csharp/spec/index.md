# Spec: National Identity Card Number (NIC) (Sri Lanka) — C#

- **Package**: `PublicProjects.SriLankaNationalIdentityCard`
- **Source**: [`src/PublicProjects.SriLankaNationalIdentityCard/SriLankaNationalIdentityCard.cs`](../src/PublicProjects.SriLankaNationalIdentityCard/SriLankaNationalIdentityCard.cs)
- **Status**: implemented
- **Twin**: the Rust crate `sri-lanka-national-identity-card`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `sri-lanka-national-identity-card` components and validator; [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `SriLankaNationalIdentityCard.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `742192757V` | `742192757V` |

## Contract

### `SriLankaNationalIdentityCard.Validate(string value) : SriLankaNationalIdentityCardError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.
- The rules are tried in this order and the first broken is returned:

1. `SriLankaNationalIdentityCardError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `SriLankaNationalIdentityCardError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `SriLankaNationalIdentityCardError.Length`: too few or too many characters once separators are removed.
4. `SriLankaNationalIdentityCardError.Date`: the embedded date of birth is not a real calendar date.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `SriLankaNationalIdentityCardError.K`).

- `SriLankaNationalIdentityCard.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `SriLankaNationalIdentityCard.Parse(x)` throws `SriLankaNationalIdentityCardException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `SriLankaNationalIdentityCard.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `SriLankaNationalIdentityCardError.Characters` | `characters that cannot appear in this identifier` | yes |
| `SriLankaNationalIdentityCardError.Length` | `the wrong number of characters` | yes |
| `SriLankaNationalIdentityCardError.Checksum` | `the check digit or check letter does not match` | no |
| `SriLankaNationalIdentityCardError.Date` | `an embedded date that is not a real calendar date` | yes |
| `SriLankaNationalIdentityCardError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `742192757V` | `null` |
| `197419202757` | `null` |
| `743992757V` | `SriLankaNationalIdentityCardError.Date` |
| `742192757Q` | `SriLankaNationalIdentityCardError.Structure` |
| `742192757` | `SriLankaNationalIdentityCardError.Length` |
| `§42192757V` | `SriLankaNationalIdentityCardError.Characters` |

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
2. the code in `src/PublicProjects.SriLankaNationalIdentityCard/SriLankaNationalIdentityCard.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` component documentation.
