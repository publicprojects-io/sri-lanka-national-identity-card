# National Identity Card Number (NIC) (Sri Lanka)

Validate the **National Identity Card Number (NIC)** of **Sri Lanka** — ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Sri Lanka (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)), ISO 3166 code `LK` |
| Identifier | National Identity Card Number (NIC) |
| Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
| Example | `742192757V` (compact form `742192757V`) |
| Check digit | none published; format rules only |
| Error kinds reported | `Characters`, `Structure`, `Length`, `Date` |

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

**Where to find it:** Printed on the National Identity Card issued by the Department for Registration of Persons, and asked for by banks, employers and state services.

## Format and validation rules

**Format:** Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

**Rules:** Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/sri-lanka-national-identity-card-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/sri-lanka-national-identity-card-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/sri-lanka-national-identity-card-with-specifications/test-vectors.json)
- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`sri-lanka-national-identity-card-c`](sri-lanka-national-identity-card-c/) | [README](sri-lanka-national-identity-card-c/README.md) | [spec](sri-lanka-national-identity-card-c/spec/index.md) |
| C++ | [`sri-lanka-national-identity-card-cpp`](sri-lanka-national-identity-card-cpp/) | [README](sri-lanka-national-identity-card-cpp/README.md) | [spec](sri-lanka-national-identity-card-cpp/spec/index.md) |
| C# | [`sri-lanka-national-identity-card-csharp`](sri-lanka-national-identity-card-csharp/) | [README](sri-lanka-national-identity-card-csharp/README.md) | [spec](sri-lanka-national-identity-card-csharp/spec/index.md) |
| Elixir | [`sri-lanka-national-identity-card-elixir`](sri-lanka-national-identity-card-elixir/) | [README](sri-lanka-national-identity-card-elixir/README.md) | [spec](sri-lanka-national-identity-card-elixir/spec/index.md) |
| Go | [`sri-lanka-national-identity-card-go`](sri-lanka-national-identity-card-go/) | [README](sri-lanka-national-identity-card-go/README.md) | [spec](sri-lanka-national-identity-card-go/spec/index.md) |
| Java | [`sri-lanka-national-identity-card-java`](sri-lanka-national-identity-card-java/) | [README](sri-lanka-national-identity-card-java/README.md) | [spec](sri-lanka-national-identity-card-java/spec/index.md) |
| JavaScript | [`sri-lanka-national-identity-card-javascript`](sri-lanka-national-identity-card-javascript/) | [README](sri-lanka-national-identity-card-javascript/README.md) | [spec](sri-lanka-national-identity-card-javascript/spec/index.md) |
| Kotlin | [`sri-lanka-national-identity-card-kotlin`](sri-lanka-national-identity-card-kotlin/) | [README](sri-lanka-national-identity-card-kotlin/README.md) | [spec](sri-lanka-national-identity-card-kotlin/spec/index.md) |
| PHP | [`sri-lanka-national-identity-card-php`](sri-lanka-national-identity-card-php/) | [README](sri-lanka-national-identity-card-php/README.md) | [spec](sri-lanka-national-identity-card-php/spec/index.md) |
| Python | [`sri-lanka-national-identity-card-python`](sri-lanka-national-identity-card-python/) | [README](sri-lanka-national-identity-card-python/README.md) | [spec](sri-lanka-national-identity-card-python/spec/index.md) |
| Ruby | [`sri-lanka-national-identity-card-ruby`](sri-lanka-national-identity-card-ruby/) | [README](sri-lanka-national-identity-card-ruby/README.md) | [spec](sri-lanka-national-identity-card-ruby/spec/index.md) |
| Rust | [`sri-lanka-national-identity-card-rust`](sri-lanka-national-identity-card-rust/) | [README](sri-lanka-national-identity-card-rust/README.md) | [spec](sri-lanka-national-identity-card-rust/spec/index.md) |
| Swift | [`sri-lanka-national-identity-card-swift`](sri-lanka-national-identity-card-swift/) | [README](sri-lanka-national-identity-card-swift/README.md) | [spec](sri-lanka-national-identity-card-swift/spec/index.md) |
| TypeScript | [`sri-lanka-national-identity-card-typescript`](sri-lanka-national-identity-card-typescript/) | [README](sri-lanka-national-identity-card-typescript/README.md) | [spec](sri-lanka-national-identity-card-typescript/spec/index.md) |
| Zig | [`sri-lanka-national-identity-card-zig`](sri-lanka-national-identity-card-zig/) | [README](sri-lanka-national-identity-card-zig/README.md) | [spec](sri-lanka-national-identity-card-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
