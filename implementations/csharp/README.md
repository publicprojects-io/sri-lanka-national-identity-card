# PublicProjects.SriLankaNationalIdentityCard

Validate the **National Identity Card Number (NIC)** of **Sri Lanka** — ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.SriLankaNationalIdentityCard
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
SriLankaNationalIdentityCard.Validate("742192757V"); // null
SriLankaNationalIdentityCard.IsValid("742192757V"); // true

// A malformed value fails with the rule it broke.
SriLankaNationalIdentityCard.Validate("\u00a742192757V"); // SriLankaNationalIdentityCardError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "742192757V";
if (SriLankaNationalIdentityCard.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(SriLankaNationalIdentityCard.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(SriLankaNationalIdentityCardError error) => error switch
{
        SriLankaNationalIdentityCardError.Characters => "This number contains characters that are not allowed.",
        SriLankaNationalIdentityCardError.Length => "This number has the wrong number of characters.",
        SriLankaNationalIdentityCardError.Checksum => "This number looks mistyped: its check digit does not match.",
        SriLankaNationalIdentityCardError.Date => "The date of birth in this number is not a real date.",
        SriLankaNationalIdentityCardError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = SriLankaNationalIdentityCard.Validate("\u00a742192757V");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(SriLankaNationalIdentityCard id) => $"stored {id.Value.Length} characters";

var id = SriLankaNationalIdentityCard.Parse("742192757V");
Assert.Equal("742192757V", id.Value);
Assert.Equal("stored 10 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("742192757V", SriLankaNationalIdentityCard.Compact("742192757V"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["742192757V", "\u00a742192757V", ""];
var accepted = inputs.Where(SriLankaNationalIdentityCard.IsValid).ToArray();
Assert.Equal(new[] { "742192757V" }, accepted);

var problems = inputs.Select(SriLankaNationalIdentityCard.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<SriLankaNationalIdentityCardException>(() => SriLankaNationalIdentityCard.Parse("\u00a742192757V"));
Assert.Equal(SriLankaNationalIdentityCardError.Characters, thrown.Error);
Assert.False(SriLankaNationalIdentityCard.TryParse("\u00a742192757V", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `742192757V` | `null` |
| `197419202757` | `null` |
| `743992757V` | `SriLankaNationalIdentityCardError.Date` |
| `742192757Q` | `SriLankaNationalIdentityCardError.Structure` |
| `742192757` | `SriLankaNationalIdentityCardError.Length` |
| `§42192757V` | `SriLankaNationalIdentityCardError.Characters` |

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Validation rules

Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `SriLankaNationalIdentityCardError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§42192757V` |
| `SriLankaNationalIdentityCardError.Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `742192757Q` |
| `SriLankaNationalIdentityCardError.Length` | too few or too many characters once separators are removed | `742192757` |
| `SriLankaNationalIdentityCardError.Date` | the embedded date of birth is not a real calendar date | `743992757V` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `SriLankaNationalIdentityCard.Validate(string) : SriLankaNationalIdentityCardError?` | Check a value; on failure, name the rule it broke. |
| `SriLankaNationalIdentityCard.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `SriLankaNationalIdentityCard.Compact(string) : string` | The normalized form that is validated and stored. |
| `SriLankaNationalIdentityCard` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `SriLankaNationalIdentityCardError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `SriLankaNationalIdentityCard.Describe(SriLankaNationalIdentityCardError) : string` | A fixed description of each error kind. |
| `SriLankaNationalIdentityCardException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- [Specification](spec/index.md)
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
