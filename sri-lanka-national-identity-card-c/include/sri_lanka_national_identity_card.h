/**
 * @file sri_lanka_national_identity_card.h
 * @brief Validate the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய
 *     அடையாள அட்டை (National Identity Card number)).
 *
 * Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
 * birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
 * twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
 * four-digit serial and the check digit. The check-digit algorithm is not published.
 *
 * Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
 * (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
 * year, the same day of the year, a four-digit serial and the check digit. The check-digit
 * algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
 * are checked.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS: a character outside the identifier's alphabet,
 *   such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE: a rule of the scheme is broken, such as an
 *   unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
 *   never issued.
 * - SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH: too few or too many characters once separators are
 *   removed.
 * - SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE: the embedded date of birth is not a real calendar date.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * Strings are NUL-terminated and read as bytes (UTF-8), exactly as the Rust crate reads its
 * &str. Every function is total: it returns for any string of any length and any bytes, never
 * reads or writes out of bounds, and keeps no state, so it is safe to call from any thread.
 *
 * This library is the C twin of the Rust crate sri-lanka-national-identity-card: same rules, same
 * error kinds, same worked examples. The contract is in spec/index.md.
 */
#ifndef SRI_LANKA_NATIONAL_IDENTITY_CARD_H
#define SRI_LANKA_NATIONAL_IDENTITY_CARD_H

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * The result of validation: SRI_LANKA_NATIONAL_IDENTITY_CARD_OK, or why the identifier failed
 * (which rule it broke).
 *
 * The error kinds are the same in every identifier library of this family, and match the Rust
 * crates' Error variants. Describe one with sri_lanka_national_identity_card_describe(); the
 * description never contains any part of the input, so it is safe to log.
 */
typedef enum sri_lanka_national_identity_card_result {
    /** Every rule passes: the value is well formed. */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_OK = 0,
    /**
     * Characters: Characters that cannot appear in this identifier. For this identifier: a
     * character outside the identifier's alphabet, such as a letter where only digits belong, a
     * lower-case letter, or a symbol.
     */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS = 1,
    /**
     * Length: The wrong number of characters. For this identifier: too few or too many characters
     * once separators are removed.
     */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH = 2,
    /**
     * Checksum: The check digit or check letter does not match. Never reported by this identifier;
     * it exists so that every identifier package has the same error kinds.
     */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_CHECKSUM = 3,
    /**
     * Date: An embedded date of birth that is not a real calendar date. For this identifier: the
     * embedded date of birth is not a real calendar date.
     */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE = 4,
    /**
     * Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
     * impossible serial). For this identifier: a rule of the scheme is broken, such as an
     * unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
     * never issued.
     */
    SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE = 5,
} sri_lanka_national_identity_card_result;

/**
 * The size of sri_lanka_national_identity_card_value::compact: longer than the compact form of any
 * valid value.
 */
#define SRI_LANKA_NATIONAL_IDENTITY_CARD_VALUE_CAPACITY 64

/**
 * A National Identity Card Number (NIC) (Sri Lanka) that has passed
 * sri_lanka_national_identity_card_validate(), held in its compact form. Make one with
 * sri_lanka_national_identity_card_parse(); two spellings of one identifier give equal compact
 * strings (compare them with strcmp).
 */
typedef struct sri_lanka_national_identity_card_value {
    /** The compact form, NUL-terminated. */
    char compact[SRI_LANKA_NATIONAL_IDENTITY_CARD_VALUE_CAPACITY];
} sri_lanka_national_identity_card_value;

/**
 * Validates a National Identity Card Number (NIC) (Sri Lanka). The value is first reduced to its
 * compact form (see sri_lanka_national_identity_card_compact()); the rules then run in order and
 * the first one broken is returned. A passing value is well formed; it is not proof that the
 * identifier was issued.
 *
 * @param value A NUL-terminated string, read as UTF-8 bytes. NULL is rejected as
 *              SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS.
 * @return SRI_LANKA_NATIONAL_IDENTITY_CARD_OK when every rule passes, otherwise the kind of the
 *     first rule broken.
 */
sri_lanka_national_identity_card_result sri_lanka_national_identity_card_validate(const char *value);

/**
 * True when sri_lanka_national_identity_card_validate() returns
 * SRI_LANKA_NATIONAL_IDENTITY_CARD_OK.
 *
 * @param value A NUL-terminated string, or NULL (which is not valid).
 */
bool sri_lanka_national_identity_card_is_valid(const char *value);

/**
 * As sri_lanka_national_identity_card_validate(), for a string given by its bytes and length rather
 * than NUL-terminated, so
 * it may contain NUL bytes (which no identifier allows).
 *
 * @param value  The bytes of the string; NULL is rejected as
 *               SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS.
 * @param length The number of bytes.
 */
sri_lanka_national_identity_card_result sri_lanka_national_identity_card_validate_n(const char *value, size_t length);

/**
 * True when sri_lanka_national_identity_card_validate_n() returns
 * SRI_LANKA_NATIONAL_IDENTITY_CARD_OK.
 *
 * @param value  The bytes of the string, or NULL (which is not valid).
 * @param length The number of bytes.
 */
bool sri_lanka_national_identity_card_is_valid_n(const char *value, size_t length);

/**
 * Writes the form that is validated and stored. The identifier with its separators (space, dot,
 * dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
 * decides whether a value is acceptable. Applying it twice gives the same result as applying it
 * once.
 *
 * It behaves like snprintf: it returns the length of the whole compact form (without the NUL)
 * and, when out_size is not zero, writes as much of it as fits in out_size - 1 bytes followed by
 * a NUL. The result was cut short exactly when the return value is out_size or more; a cut may
 * fall inside a multi-byte character. Nothing is written when out_size is zero.
 *
 * @param value    A NUL-terminated string; NULL compacts to the empty string.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t sri_lanka_national_identity_card_compact(const char *value, char *out, size_t out_size);

/**
 * As sri_lanka_national_identity_card_compact(), for a string given by its bytes and length rather
 * than NUL-terminated. A NUL
 * byte in the value is kept in the compact form like any other non-separator byte, so use the
 * returned length rather than strlen on the result.
 *
 * @param value    The bytes of the string; NULL compacts to the empty string.
 * @param length   The number of bytes.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t sri_lanka_national_identity_card_compact_n(const char *value, size_t length, char *out, size_t out_size);

/**
 * Validates the value as sri_lanka_national_identity_card_validate() does and, when it is valid,
 * keeps its compact form.
 *
 * @param value A NUL-terminated string, or NULL (rejected as
 *              SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS).
 * @param out   Receives the compact form when the result is SRI_LANKA_NATIONAL_IDENTITY_CARD_OK,
 *              and the empty string
 *              otherwise; NULL is rejected as SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS.
 * @return The same result as sri_lanka_national_identity_card_validate().
 */
sri_lanka_national_identity_card_result sri_lanka_national_identity_card_parse(const char *value, sri_lanka_national_identity_card_value *out);

/**
 * A short lower-case description of a result, the same text as the Rust crate's Display for
 * the matching Error (and "valid" for SRI_LANKA_NATIONAL_IDENTITY_CARD_OK). It never contains any
 * part of the input.
 *
 * @param result A sri_lanka_national_identity_card_result value.
 * @return A static string; "unknown result" for a value outside the enum.
 */
const char *sri_lanka_national_identity_card_describe(sri_lanka_national_identity_card_result result);

#ifdef __cplusplus
}
#endif

#endif /* SRI_LANKA_NATIONAL_IDENTITY_CARD_H */
