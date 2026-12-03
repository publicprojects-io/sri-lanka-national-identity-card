//! # National Identity Card Number (NIC) — Sri Lanka
//!
//! Validate the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள
//! அட்டை (National Identity Card number)).
//!
//! Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
//! birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
//! twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
//! four-digit serial and the check digit. The check-digit algorithm is not published.
//!
//! **Where to find it:** Printed on the National Identity Card issued by the Department for
//! Registration of Persons, and asked for by banks, employers and state services.
//!
//! |  |  |
//! |---|---|
//! | Country | Sri Lanka (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)), ISO 3166 code `LK` |
//! | Identifier | National Identity Card Number (NIC) |
//! | Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
//! | Check digit | none published; format rules only |
//! | Errors this crate can report | [`Error::Characters`], [`Error::Structure`], [`Error::Length`], [`Error::Date`] |
//!
//! ## Format
//!
//! Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
//! birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
//! twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
//! four-digit serial and the check digit. The check-digit algorithm is not published.
//!
//! ## Validation rules
//!
//! Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
//! (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
//! year, the same day of the year, a four-digit serial and the check digit. The check-digit
//! algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
//! are checked.
//!
//! The rules are tried in order and the first one broken is reported:
//!
//! - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//! - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
//! - [`Error::Length`]: too few or too many characters once separators are removed.
//! - [`Error::Date`]: the embedded date of birth is not a real calendar date.
//!
//! A string that breaks a rule is invalid data, so it is reported, never repaired: nothing is
//! trimmed to length, padded, re-cased or guessed. A value that passes is well formed; it does not
//! prove that the identifier was issued, or that it belongs to the person presenting it.
//!
//! ## Normalization
//!
//! The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
//! See [`compact`].
//!
//! ## Quick start
//!
//! ```
//! use sri_lanka_national_identity_card::{is_valid, validate, Error};
//!
//! assert_eq!(validate("742192757V"), Ok(()));
//! assert!(is_valid("742192757V"));
//! assert_eq!(validate("§42192757V"), Err(Error::Characters));
//! ```
//!
//! ## Handling errors
//!
//! Every [`Error`] variant names the rule that failed, so a form can say exactly what is wrong.
//!
//! ```
//! use sri_lanka_national_identity_card::{validate, Error};
//!
//! match validate("742192757V") {
//!     Ok(()) => println!("valid"),
//!     Err(Error::Characters) => println!("characters: {error_text}", error_text = Error::Characters),
//!     Err(Error::Structure) => println!("structure: {error_text}", error_text = Error::Structure),
//!     Err(Error::Length) => println!("length: {error_text}", error_text = Error::Length),
//!     Err(Error::Date) => println!("date: {error_text}", error_text = Error::Date),
//!     Err(other) => println!("invalid: {other}"),
//! }
//! ```
//!
//! ## Keeping a validated value
//!
//! [`SriLankaNationalIdentityCard`] holds an identifier that has passed [`validate`], in its
//! [`compact`] form, so code that
//! receives one never needs to validate it again.
//!
//! ```
//! use sri_lanka_national_identity_card::SriLankaNationalIdentityCard;
//!
//! let id: SriLankaNationalIdentityCard = "742192757V".parse()?;
//! assert_eq!(id.as_str(), "742192757V");
//! # Ok::<(), sri_lanka_national_identity_card::Error>(())
//! ```
//!
//! ## Worked examples
//!
//! ```
//! use sri_lanka_national_identity_card::{validate, Error};
//!
//! assert_eq!(validate("742192757V"), Ok(()));
//! assert_eq!(validate("197419202757"), Ok(()));
//! assert_eq!(validate("743992757V"), Err(Error::Date));
//! assert_eq!(validate("742192757Q"), Err(Error::Structure));
//! assert_eq!(validate("742192757"), Err(Error::Length));
//! assert_eq!(validate("§42192757V"), Err(Error::Characters));
//! ```
//!
//! ## Privacy
//!
//! A national identifier is personal data. Validate it where it is entered, store it only where
//! it is needed, and keep it out of logs, URLs and error messages. This crate never logs, stores or
//! transmits anything; [`Error`] values carry no part of the input.
//!
//! ## Specification
//!
//! The contract this crate implements, with every rule and worked example, is in `spec/index.md`
//! in the crate's source. The spec is the source of truth: a change to a rule changes the spec,
//! the code, this documentation and the tests together.
//!
//! ## References
//!
//! - [National identity card (Sri Lanka)](https://en.wikipedia.org/wiki/National_identity_card_(Sri_Lanka))
//! - Lily Design System `sri-lanka-national-identity-card-input` and `sri-lanka-national-identity-card-view` components, whose documented format
//!   and validator this crate follows.
//!
#![forbid(unsafe_code)]
#![deny(missing_docs)]
#![deny(clippy::pedantic)]

use core::fmt;
use core::str::FromStr;

/// Why an identifier failed validation: which rule it broke.
///
/// [`validate`] reports the first rule broken. The variants are the same in every identifier
/// crate of this family, so code that handles several identifiers can treat their errors alike.
/// An `Error` carries no part of the rejected input, so it is safe to log.
///
/// # Examples
///
/// ```
/// use sri_lanka_national_identity_card::{validate, Error};
///
/// let error = validate("§42192757V").unwrap_err();
/// assert_eq!(error, Error::Characters);
/// assert_eq!(error.to_string(), "characters that cannot appear in this identifier");
/// ```
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum Error {
    /// Characters that cannot appear in this identifier. This crate reports it for a character
    /// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
    /// letter, or a symbol.
    ///
    /// ```
    /// assert_eq!(sri_lanka_national_identity_card::validate("§42192757V"), Err(sri_lanka_national_identity_card::Error::Characters));
    /// ```
    Characters,

    /// The wrong number of characters. This crate reports it for too few or too many characters
    /// once separators are removed.
    ///
    /// ```
    /// assert_eq!(sri_lanka_national_identity_card::validate("742192757"), Err(sri_lanka_national_identity_card::Error::Length));
    /// ```
    Length,

    /// The check digit or check letter does not match. This identifier's rules never report this
    /// variant; it exists so that every identifier crate has the same error type.
    Checksum,

    /// An embedded date of birth that is not a real calendar date. This crate reports it for the
    /// embedded date of birth is not a real calendar date.
    ///
    /// ```
    /// assert_eq!(sri_lanka_national_identity_card::validate("743992757V"), Err(sri_lanka_national_identity_card::Error::Date));
    /// ```
    Date,

    /// Another structural rule of the scheme (an unassigned prefix, a reserved block, an impossible
    /// serial). This crate reports it for a rule of the scheme is broken, such as an unassigned
    /// prefix, a reserved block, a region code that does not exist, or a serial that is never
    /// issued.
    ///
    /// ```
    /// assert_eq!(sri_lanka_national_identity_card::validate("742192757Q"), Err(sri_lanka_national_identity_card::Error::Structure));
    /// ```
    Structure,
}

/// Writes a short lower-case description of the rule that failed, suitable for a log line or
/// as the basis of a user-facing message.
impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Characters => "characters that cannot appear in this identifier",
            Self::Length => "the wrong number of characters",
            Self::Checksum => "the check digit or check letter does not match",
            Self::Date => "an embedded date that is not a real calendar date",
            Self::Structure => "a structural rule of the scheme is broken",
        })
    }
}

/// `Error` is a standard error, so it works with `?`, `Box<dyn std::error::Error>` and error
/// reporting crates.
impl std::error::Error for Error {}

/// Short alias used by the validator below, so that each rule reads `Err(E::Checksum)`.
type E = Error;

/// Validates a National Identity Card Number (NIC) (Sri Lanka).
///
/// Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
/// (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
/// year, the same day of the year, a four-digit serial and the check digit. The check-digit
/// algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
/// are checked.
///
/// The value is first reduced to its [`compact`] form; the rules then run in order and the
/// first one broken is returned.
///
/// # Arguments
///
/// * `value` — the identifier as typed or stored, with or without separators.
///
/// # Returns
///
/// `Ok(())` when every rule passes. A passing value is well formed; it is not proof that the
/// identifier was issued.
///
/// # Errors
///
/// - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
/// - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
/// - [`Error::Length`]: too few or too many characters once separators are removed.
/// - [`Error::Date`]: the embedded date of birth is not a real calendar date.
///
/// # Examples
///
/// ```
/// use sri_lanka_national_identity_card::{validate, Error};
///
/// assert_eq!(validate("742192757V"), Ok(()));
/// assert_eq!(validate("§42192757V"), Err(Error::Characters));
/// ```
pub fn validate(value: &str) -> Result<(), Error> {
    // Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(&compact(value))
}

/// True when [`validate`] accepts the identifier.
///
/// Use it where only a yes or no is needed, such as filtering a list; use [`validate`] when the
/// reason for a rejection matters.
///
/// # Examples
///
/// ```
/// use sri_lanka_national_identity_card::is_valid;
///
/// assert!(is_valid("742192757V"));
/// assert!(!is_valid(""));
/// ```
#[must_use]
pub fn is_valid(value: &str) -> bool {
    validate(value).is_ok()
}

/// A National Identity Card Number (NIC) (Sri Lanka) that has passed [`validate`], held in its
/// [`compact`] form.
///
/// The only ways to make one are [`SriLankaNationalIdentityCard::parse`], [`str::parse`] and [`TryFrom<&str>`], and each
/// validates first, so holding a `SriLankaNationalIdentityCard` proves the value is well formed. Equality, ordering
/// and hashing use the compact form, so two spellings of the same identifier compare equal.
///
/// # Examples
///
/// ```
/// use sri_lanka_national_identity_card::SriLankaNationalIdentityCard;
///
/// let id: SriLankaNationalIdentityCard = "742192757V".parse()?;
/// assert_eq!(id.as_str(), "742192757V");
/// assert_eq!(id.to_string(), "742192757V");
/// # Ok::<(), sri_lanka_national_identity_card::Error>(())
/// ```
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct SriLankaNationalIdentityCard(String);

impl SriLankaNationalIdentityCard {
    /// Validates the identifier and keeps its [`compact`] form.
    ///
    /// # Errors
    ///
    /// The first rule the identifier breaks, as an [`Error`]; see [`validate`].
    ///
    /// # Examples
    ///
    /// ```
    /// use sri_lanka_national_identity_card::{SriLankaNationalIdentityCard, Error};
    ///
    /// assert!(SriLankaNationalIdentityCard::parse("742192757V").is_ok());
    /// assert_eq!(SriLankaNationalIdentityCard::parse("§42192757V"), Err(Error::Characters));
    /// ```
    pub fn parse(value: &str) -> Result<Self, Error> {
        let normalized = compact(value);
        validate_compact(&normalized)?;
        Ok(Self(normalized))
    }

    /// The identifier in its [`compact`] form.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = sri_lanka_national_identity_card::SriLankaNationalIdentityCard::parse("742192757V").unwrap();
    /// assert_eq!(id.as_str(), "742192757V");
    /// ```
    #[must_use]
    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// The identifier in its [`compact`] form, as an owned string.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = sri_lanka_national_identity_card::SriLankaNationalIdentityCard::parse("742192757V").unwrap();
    /// assert_eq!(id.into_string(), "742192757V");
    /// ```
    #[must_use]
    pub fn into_string(self) -> String {
        self.0
    }
}

/// Parses with [`SriLankaNationalIdentityCard::parse`], so `"...".parse::<SriLankaNationalIdentityCard>()` validates.
impl FromStr for SriLankaNationalIdentityCard {
    type Err = Error;

    fn from_str(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Converts with [`SriLankaNationalIdentityCard::parse`], so `SriLankaNationalIdentityCard::try_from("...")` validates.
impl TryFrom<&str> for SriLankaNationalIdentityCard {
    type Error = Error;

    fn try_from(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Writes the [`compact`] form, without separators.
impl fmt::Display for SriLankaNationalIdentityCard {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

/// Borrows the [`compact`] form.
impl AsRef<str> for SriLankaNationalIdentityCard {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
///
/// [`validate`] calls this first, and [`SriLankaNationalIdentityCard`] stores its result. It never fails and never
/// panics: validation, not normalization, decides whether the value is acceptable. Applying it
/// twice gives the same result as applying it once.
///
/// # Examples
///
/// ```
/// assert_eq!(sri_lanka_national_identity_card::compact("742192757V"), "742192757V");
/// ```
#[must_use]
pub fn compact(value: &str) -> String {
    strip_separators(value)
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken. Every slice it takes is preceded by a character or
// length check, so slicing never splits a multi-byte character and never panics.

fn validate_compact(s: &str) -> Result<(), E> {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    let day = match s.len() {
        10 if is_digits(&s[..9]) && matches!(s.as_bytes()[9], b'V' | b'X') => field(&s[2..5]),
        12 if is_digits(s) => field(&s[4..7]),
        10 | 12 => return Err(E::Structure),
        _ => return Err(E::Length),
    };
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if (1..=366).contains(&day) || (501..=866).contains(&day) {
        Ok(())
    } else {
        Err(E::Date)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier crate carries its own copy of the helpers it uses, so the
// crates share no code and have no dependencies.

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
fn strip_separators(value: &str) -> String {
    value
        .chars()
        .filter(|c| !matches!(c, ' ' | '.' | '-' | '/'))
        .collect()
}

/// True when `s` is non-empty and every character is an ASCII digit.
fn is_digits(s: &str) -> bool {
    !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())
}

/// True when `s` is non-empty and every character is an ASCII digit or upper-case letter.
fn is_upper_alnum(s: &str) -> bool {
    !s.is_empty()
        && s.bytes()
            .all(|b| b.is_ascii_digit() || b.is_ascii_uppercase())
}

/// The decimal value of an all-digit string; long input saturates.
fn number(s: &str) -> u64 {
    s.bytes().fold(0u64, |n, b| {
        n.saturating_mul(10)
            .saturating_add(u64::from(b.wrapping_sub(b'0')))
    })
}

/// The decimal value of a short all-digit field (a day, a month, a year).
fn field(s: &str) -> u32 {
    u32::try_from(number(s)).unwrap_or(u32::MAX)
}

/// The README's code examples, compiled and run as doctests so that the README cannot drift
/// from the code.
#[cfg(doctest)]
#[doc = include_str!("../README.md")]
pub struct ReadmeDoctests;

#[cfg(test)]
mod tests {
    use super::*;

    /// The documented example is valid, and every constructor agrees with `validate`.
    #[test]
    fn example_is_valid() {
        assert_eq!(validate("742192757V"), Ok(()));
        assert!(is_valid("742192757V"));
        let id = SriLankaNationalIdentityCard::parse("742192757V").unwrap();
        assert_eq!(id.as_str(), compact("742192757V"));
        assert_eq!(id.as_str(), "742192757V");
        assert_eq!(id.to_string(), id.as_ref());
        assert_eq!(
            SriLankaNationalIdentityCard::try_from("742192757V"),
            Ok(id.clone())
        );
        assert_eq!(
            "742192757V".parse::<SriLankaNationalIdentityCard>(),
            Ok(id.clone())
        );
        assert_eq!(id.into_string(), compact("742192757V"));
    }

    /// Every worked example in the spec gives the documented result.
    #[test]
    fn worked_examples() {
        assert_eq!(validate("742192757V"), Ok(()));
        assert_eq!(validate("197419202757"), Ok(()));
        assert_eq!(validate("743992757V"), Err(E::Date));
        assert_eq!(validate("742192757Q"), Err(E::Structure));
        assert_eq!(validate("742192757"), Err(E::Length));
        assert_eq!(validate("§42192757V"), Err(E::Characters));
    }

    /// Invariant: `compact` is idempotent, and validating a value or its compact form agrees.
    #[test]
    fn compact_is_idempotent() {
        for (value, _) in WORKED {
            let once = compact(value);
            assert_eq!(compact(&once), once);
            assert_eq!(validate(value), validate(&once));
        }
    }

    /// Invariant: validation is total. No input panics, including multi-byte characters at
    /// every position and strings of every length up to well past the identifier's.
    #[test]
    fn never_panics() {
        let example: Vec<char> = "742192757V".chars().collect();
        for i in 0..example.len() {
            for replacement in ['é', '€', '𝟘', '\u{0}', 'a', 'Z', '-', ' '] {
                let mut chars = example.clone();
                chars[i] = replacement;
                let value: String = chars.iter().collect();
                let _ = validate(&value);
                let _ = compact(&value);
            }
        }
        // A two-byte character in place of two one-byte characters keeps the byte length the
        // same, which catches a validator that checks the length in bytes and then slices.
        for i in 0..example.len().saturating_sub(1) {
            for replacement in ['é', 'ß', 'Ñ'] {
                let mut chars = example.clone();
                chars[i] = replacement;
                chars.remove(i + 1);
                let _ = validate(&chars.iter().collect::<String>());
            }
        }
        for n in 0..40 {
            for c in ['0', '9', 'A', 'é', '€', '§'] {
                let _ = validate(&c.to_string().repeat(n));
            }
        }
    }

    /// Invariant: an `Error` displays as a fixed description and never echoes the input.
    #[test]
    fn errors_do_not_echo_input() {
        let error = validate("§42192757V").unwrap_err();
        assert_eq!(error, E::Characters);
        assert!(!error.to_string().contains('§'));
        assert_eq!(
            E::Checksum.to_string(),
            "the check digit or check letter does not match"
        );
    }

    /// The worked examples, shared by the tests above.
    const WORKED: &[(&str, Result<(), Error>)] = &[
        ("742192757V", Ok(())),
        ("197419202757", Ok(())),
        ("743992757V", Err(Error::Date)),
        ("742192757Q", Err(Error::Structure)),
        ("742192757", Err(Error::Length)),
        ("§42192757V", Err(Error::Characters)),
    ];

    /// The `WORKED` table and the assertions in `worked_examples` agree.
    #[test]
    fn worked_table() {
        for (value, expected) in WORKED {
            assert_eq!(validate(value), *expected, "{value}");
        }
    }

    #[test]
    fn accepts_both_forms() {
        // The twelve-digit form issued since 2016.
        assert_eq!(validate("197419202757"), Ok(()));
        // Day 399 falls between the male and female ranges.
        assert_eq!(validate("743992757V"), Err(E::Date));
        // The old form must end in V or X.
        assert_eq!(validate("742192757Q"), Err(E::Structure));
    }

    #[test]
    fn covers_worked_cases() {
        assert_eq!(validate("742192757"), Err(E::Length));
    }
}
