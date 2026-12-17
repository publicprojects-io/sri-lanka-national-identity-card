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

- [Language-neutral specification](specifications/spec/index.md)
- [Algorithm (pseudocode)](specifications/spec/algorithm.md)
- [Test vectors (JSON)](specifications/test-vectors.json)
- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`implementations/c/`](implementations/c/) | [README](implementations/c/README.md) | [spec](implementations/c/spec/index.md) |
| C++ | [`implementations/cpp/`](implementations/cpp/) | [README](implementations/cpp/README.md) | [spec](implementations/cpp/spec/index.md) |
| C# | [`implementations/csharp/`](implementations/csharp/) | [README](implementations/csharp/README.md) | [spec](implementations/csharp/spec/index.md) |
| Elixir | [`implementations/elixir/`](implementations/elixir/) | [README](implementations/elixir/README.md) | [spec](implementations/elixir/spec/index.md) |
| Go | [`implementations/go/`](implementations/go/) | [README](implementations/go/README.md) | [spec](implementations/go/spec/index.md) |
| Java | [`implementations/java/`](implementations/java/) | [README](implementations/java/README.md) | [spec](implementations/java/spec/index.md) |
| JavaScript | [`implementations/javascript/`](implementations/javascript/) | [README](implementations/javascript/README.md) | [spec](implementations/javascript/spec/index.md) |
| Kotlin | [`implementations/kotlin/`](implementations/kotlin/) | [README](implementations/kotlin/README.md) | [spec](implementations/kotlin/spec/index.md) |
| PHP | [`implementations/php/`](implementations/php/) | [README](implementations/php/README.md) | [spec](implementations/php/spec/index.md) |
| Python | [`implementations/python/`](implementations/python/) | [README](implementations/python/README.md) | [spec](implementations/python/spec/index.md) |
| Ruby | [`implementations/ruby/`](implementations/ruby/) | [README](implementations/ruby/README.md) | [spec](implementations/ruby/spec/index.md) |
| Rust | [`implementations/rust/`](implementations/rust/) | [README](implementations/rust/README.md) | [spec](implementations/rust/spec/index.md) |
| Swift | [`implementations/swift/`](implementations/swift/) | [README](implementations/swift/README.md) | [spec](implementations/swift/spec/index.md) |
| TypeScript | [`implementations/typescript/`](implementations/typescript/) | [README](implementations/typescript/README.md) | [spec](implementations/typescript/spec/index.md) |
| Zig | [`implementations/zig/`](implementations/zig/) | [README](implementations/zig/README.md) | [spec](implementations/zig/spec/index.md) |

## Repository and ownership

This is the repository [`publicprojects-io/sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card),
administered by the `publicprojects-io/sri-lanka-national-identity-card-maintainers` team. Its hand-written inputs are `identifier.toml` (names,
description, references and worked vectors) and `defs/` (the validator in each language and the
specification's algorithm fragment); everything else is generated from them by the shared
generator in [`publicprojects-io/identifiers`](https://github.com/publicprojects-io/identifiers).
Change the inputs, regenerate, and every package and the specification change together.

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
