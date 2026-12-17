# sri-lanka-national-identity-card-with-ruby

Validate the **National Identity Card Number (NIC)** of **Sri Lanka** — ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust): same rules, same results.

## Introduction

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

**Where to find it:** Printed on the National Identity Card issued by the Department for Registration of Persons, and asked for by banks, employers and state services.

| | |
|---|---|
| Country | Sri Lanka (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)), ISO 3166 code `LK` |
| Identifier | National Identity Card Number (NIC) |
| Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
| Check digit | none published; format rules only |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```sh
gem install publicprojects-sri-lanka-national-identity-card
```

Or in a Gemfile:

```ruby
gem "publicprojects-sri-lanka-national-identity-card"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/sri_lanka_national_identity_card"`; everything lives in the module `PublicProjects::SriLankaNationalIdentityCard`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/sri_lanka_national_identity_card"

# A well-formed value passes.
PublicProjects::SriLankaNationalIdentityCard.validate("742192757V") # => nil
PublicProjects::SriLankaNationalIdentityCard.valid?("742192757V") # => true

# A malformed value fails with the rule it broke.
PublicProjects::SriLankaNationalIdentityCard.validate("§42192757V") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/sri_lanka_national_identity_card"

typed = "742192757V"
PublicProjects::SriLankaNationalIdentityCard.validate(typed) # => nil
PublicProjects::SriLankaNationalIdentityCard.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/sri_lanka_national_identity_card"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::SriLankaNationalIdentityCard.validate("§42192757V")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/sri_lanka_national_identity_card"

number = PublicProjects::SriLankaNationalIdentityCard::Identifier.parse("742192757V")
number.value # => "742192757V"
number.to_s # => "742192757V"
"stored #{number.value.length} characters" # => "stored 10 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/sri_lanka_national_identity_card"

PublicProjects::SriLankaNationalIdentityCard.compact("742192757V") # => "742192757V"
```

### 5. Check many values at once

```ruby
require "publicprojects/sri_lanka_national_identity_card"

inputs = ["742192757V", "§42192757V", ""]
inputs.select { |value| PublicProjects::SriLankaNationalIdentityCard.valid?(value) } # => ["742192757V"]
inputs.count { |value| PublicProjects::SriLankaNationalIdentityCard.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/sri_lanka_national_identity_card"

error =
  begin
    PublicProjects::SriLankaNationalIdentityCard::Identifier.parse("§42192757V")
  rescue PublicProjects::SriLankaNationalIdentityCard::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::SriLankaNationalIdentityCard.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::SriLankaNationalIdentityCard::Identifier.try_parse("§42192757V") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `742192757V` | `nil` |
| `197419202757` | `nil` |
| `743992757V` | `:date` |
| `742192757Q` | `:structure` |
| `742192757` | `:length` |
| `§42192757V` | `:characters` |

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Validation rules

Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§42192757V` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `742192757Q` |
| `:length` | too few or too many characters once separators are removed | `742192757` |
| `:date` | the embedded date of birth is not a real calendar date | `743992757V` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::SriLankaNationalIdentityCard.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::SriLankaNationalIdentityCard.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::SriLankaNationalIdentityCard.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::SriLankaNationalIdentityCard.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::SriLankaNationalIdentityCard::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::SriLankaNationalIdentityCard::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::SriLankaNationalIdentityCard::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
- **Same as Rust.** Results match the Rust crate `sri-lanka-national-identity-card` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. This scheme publishes no check-digit algorithm, so format rules are all that can be checked.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- [Specification](spec/index.md)
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
