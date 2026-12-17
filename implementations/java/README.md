# sri-lanka-national-identity-card-with-java

Validate the **National Identity Card Number (NIC)** of **Sri Lanka** — ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>sri-lanka-national-identity-card-with-java</artifactId>
  <version>0.1.1</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:sri-lanka-national-identity-card-with-java:0.1.1")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.sri_lanka_national_identity_card` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;

// A well-formed value passes.
SriLankaNationalIdentityCard.validate("742192757V"); // Optional.empty
SriLankaNationalIdentityCard.isValid("742192757V"); // true

// A malformed value fails with the rule it broke.
SriLankaNationalIdentityCard.validate("\u00a742192757V"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "742192757V";
if (SriLankaNationalIdentityCard.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(SriLankaNationalIdentityCard.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = SriLankaNationalIdentityCard.validate("\u00a742192757V");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

SriLankaNationalIdentityCard id = SriLankaNationalIdentityCard.parse("742192757V");
assertEquals("742192757V", id.value());
assertEquals("stored 10 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("742192757V", SriLankaNationalIdentityCard.compact("742192757V"));
```

### 5. Check many values at once

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("742192757V", "\u00a742192757V", "");
List<String> accepted = inputs.stream().filter(SriLankaNationalIdentityCard::isValid).toList();
assertEquals(List.of("742192757V"), accepted);

long problems = inputs.stream().map(SriLankaNationalIdentityCard::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard;
import io.publicprojects.sri_lanka_national_identity_card.ErrorKind;
import io.publicprojects.sri_lanka_national_identity_card.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> SriLankaNationalIdentityCard.parse("\u00a742192757V"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(SriLankaNationalIdentityCard.tryParse("\u00a742192757V").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `742192757V` | `Optional.empty()` |
| `197419202757` | `Optional.empty()` |
| `743992757V` | `Optional.of(ErrorKind.DATE)` |
| `742192757Q` | `Optional.of(ErrorKind.STRUCTURE)` |
| `742192757` | `Optional.of(ErrorKind.LENGTH)` |
| `§42192757V` | `Optional.of(ErrorKind.CHARACTERS)` |

## Format

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published.

## Validation rules

Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§42192757V` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `742192757Q` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `742192757` |
| `ErrorKind.DATE` | the embedded date of birth is not a real calendar date | `743992757V` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `SriLankaNationalIdentityCard.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `SriLankaNationalIdentityCard.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `SriLankaNationalIdentityCard.compact(String) : String` | The normalized form that is validated and stored. |
| `SriLankaNationalIdentityCard` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
- [Specification](spec/index.md)
- Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
