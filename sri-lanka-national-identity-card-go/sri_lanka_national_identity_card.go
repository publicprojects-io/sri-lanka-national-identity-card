// Package sri_lanka_national_identity_card validates the National Identity Card Number (NIC) of Sri
// Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number)).
//
// Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
// birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
// twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
// four-digit serial and the check digit. The check-digit algorithm is not published.
//
// Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
// (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
// year, the same day of the year, a four-digit serial and the check digit. The check-digit
// algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
// are checked.
//
// The rules are tried in order and the first one broken is reported:
//
//   - Characters: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//   - Structure: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
//   - Length: too few or too many characters once separators are removed.
//   - Date: the embedded date of birth is not a real calendar date.
//
// Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
// that passes is well formed; it does not prove that the identifier was issued.
//
// This module is the Go twin of the Rust crate sri-lanka-national-identity-card: same rules, same
// error kinds, same worked examples. The contract is in spec/index.md.
package sri_lanka_national_identity_card

// ErrorKind is why an identifier failed validation: which rule it broke. It implements error,
// and its message never contains any part of the input, so it is safe to log. The kinds are the
// same in every identifier module of this family, and match the Rust crates' Error variants.
type ErrorKind int

// none is the internal "no rule broken" result of the validator; Validate turns it into nil.
const none ErrorKind = -1

const (
	// Characters: Characters that cannot appear in this identifier. For this identifier: a character
	// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
	// letter, or a symbol.
	Characters ErrorKind = iota

	// Length: The wrong number of characters. For this identifier: too few or too many characters once
	// separators are removed.
	Length

	// Checksum: The check digit or check letter does not match. Never reported by this identifier; it
	// exists so that every identifier package has the same error kinds.
	Checksum

	// Date: An embedded date of birth that is not a real calendar date. For this identifier: the
	// embedded date of birth is not a real calendar date.
	Date

	// Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
	// impossible serial). For this identifier: a rule of the scheme is broken, such as an unassigned
	// prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
	Structure
)

// Error returns a short lower-case description of the rule, the same text as the Rust crate's
// Display. It never contains any part of the input.
func (k ErrorKind) Error() string {
	switch k {
	case Characters:
		return "characters that cannot appear in this identifier"
	case Length:
		return "the wrong number of characters"
	case Checksum:
		return "the check digit or check letter does not match"
	case Date:
		return "an embedded date that is not a real calendar date"
	case Structure:
		return "a structural rule of the scheme is broken"
	}
	return "unknown error kind"
}

// String returns the kind's name, such as "Checksum".
func (k ErrorKind) String() string {
	switch k {
	case Characters:
		return "Characters"
	case Length:
		return "Length"
	case Checksum:
		return "Checksum"
	case Date:
		return "Date"
	case Structure:
		return "Structure"
	}
	return "ErrorKind(?)"
}

// Validate validates a National Identity Card Number (NIC) (Sri Lanka). The value is first reduced
// to its Compact form; the rules then run in order and the first one broken is returned as an
// ErrorKind. It returns nil when every rule passes. A passing value is well formed; it is not proof
// that the identifier was issued.
func Validate(value string) error {
	// Separators are removed first, then the identifier's own rules run on what remains.
	if k := validateCompact(compactUnchecked(value)); k != none {
		return k
	}
	return nil
}

// IsValid reports whether Validate accepts the identifier.
func IsValid(value string) bool {
	return Validate(value) == nil
}

// Compact returns the form that is validated and stored. The identifier with its separators (space,
// dot, dash, slash) removed; nothing else is touched. It never fails: validation, not
// normalization, decides whether a value is acceptable. Applying it twice gives the same result as
// applying it once.
func Compact(value string) string {
	return compactUnchecked(value)
}

// SriLankaNationalIdentityCard is a National Identity Card Number (NIC) (Sri Lanka) that has passed
// Validate, held in its Compact form. Make one with Parse; two spellings of one identifier give
// equal values. The zero value holds an empty string and was never validated.
type SriLankaNationalIdentityCard struct {
	value string
}

// Parse validates the identifier and keeps its Compact form. The error, when not nil, is the
// ErrorKind of the first rule broken.
func Parse(value string) (SriLankaNationalIdentityCard, error) {
	normalized := compactUnchecked(value)
	if k := validateCompact(normalized); k != none {
		return SriLankaNationalIdentityCard{}, k
	}
	return SriLankaNationalIdentityCard{value: normalized}, nil
}

// String returns the Compact form, without separators.
func (id SriLankaNationalIdentityCard) String() string {
	return id.value
}

// MarshalText returns the Compact form, so encoding/json writes the identifier as a string.
func (id SriLankaNationalIdentityCard) MarshalText() ([]byte, error) {
	return []byte(id.value), nil
}

// UnmarshalText validates the text as Parse does.
func (id *SriLankaNationalIdentityCard) UnmarshalText(text []byte) error {
	parsed, err := Parse(string(text))
	if err != nil {
		return err
	}
	*id = parsed
	return nil
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or none when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

func validateCompact(s string) ErrorKind {
	// Only digits and upper-case letters may appear (the old form ends in V or X).
	if !isUpperAlnum(s) {
		return Characters
	}
	// Pick out the three-digit day-of-year field according to the form:
	// old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
	// new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
	// any other length is Length.
	var day int
	switch {
	case len(s) == 10 && isDigits(s[:9]) && (s[9] == 'V' || s[9] == 'X'):
		day = field(s[2:5])
	case len(s) == 12 && isDigits(s):
		day = field(s[4:7])
	case len(s) == 10 || len(s) == 12:
		return Structure
	default:
		return Length
	}
	// The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
	// error. No check digit is applied because none is published.
	if (day >= 1 && day <= 366) || (day >= 501 && day <= 866) {
		return none
	}
	return Date
}

// compactUnchecked removes separators; see Compact.
func compactUnchecked(value string) string {
	return stripSeparators(value)
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier module carries its own copy of the helpers it uses, so the
// modules share no code and have no dependencies.

// stripSeparators returns the identifier with its separators (space, dot, dash, slash)
// removed; nothing else is touched.
func stripSeparators(value string) string {
	out := make([]byte, 0, len(value))
	for i := 0; i < len(value); i++ {
		switch value[i] {
		case ' ', '.', '-', '/':
		default:
			out = append(out, value[i])
		}
	}
	return string(out)
}

// isDigits reports whether s is non-empty and every byte is an ASCII digit.
func isDigits(s string) bool {
	if len(s) == 0 {
		return false
	}
	for i := 0; i < len(s); i++ {
		if s[i] < '0' || s[i] > '9' {
			return false
		}
	}
	return true
}

// isUpperAlnum reports whether s is non-empty and every byte is an ASCII digit or upper-case
// letter.
func isUpperAlnum(s string) bool {
	if len(s) == 0 {
		return false
	}
	for i := 0; i < len(s); i++ {
		c := s[i]
		if !((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z')) {
			return false
		}
	}
	return true
}

// number returns the decimal value of an all-digit string; a value too large saturates at MaxUint64.
func number(s string) uint64 {
	const maxUint64 = ^uint64(0)
	var n uint64
	for i := 0; i < len(s); i++ {
		d := uint64(s[i] - '0')
		if n > (maxUint64-d)/10 {
			n = maxUint64
		} else {
			n = n*10 + d
		}
	}
	return n
}

// field returns the decimal value of a short all-digit field (a day, a month, a year); saturates at MaxInt32.
func field(s string) int {
	const maxInt32 = 1<<31 - 1
	n := number(s)
	if n > maxInt32 {
		return maxInt32
	}
	return int(n)
}
