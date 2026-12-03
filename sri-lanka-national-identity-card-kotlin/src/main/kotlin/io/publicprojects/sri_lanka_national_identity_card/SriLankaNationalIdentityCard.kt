package io.publicprojects.sri_lanka_national_identity_card

/**
 * A National Identity Card Number (NIC) (Sri Lanka) that has passed validate, held in its compact
 * form; its companion object holds the functions that validate one.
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
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * The constructor is private: the only ways to make a value are [parse] and [parseOrNull], and
 * both validate first, so holding one proves the value is well formed. Equality uses the compact
 * form, so two spellings of the same identifier are equal. This is a plain class rather than a
 * value class so that Java callers see ordinary method names.
 *
 * This package is the Kotlin twin of the Rust crate `sri-lanka-national-identity-card`: same rules,
 * same error kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * ```kotlin
 * SriLankaNationalIdentityCard.validate("742192757V") // null
 * SriLankaNationalIdentityCard.parse("742192757V").value // "742192757V"
 * ```
 *
 * @property value The identifier in its [compact] form.
 */
class SriLankaNationalIdentityCard private constructor(val value: String) : Comparable<SriLankaNationalIdentityCard> {
    /** True when both hold the same compact form. */
    override fun equals(other: Any?): Boolean = other is SriLankaNationalIdentityCard && value == other.value

    override fun hashCode(): Int = value.hashCode()

    /** Orders by the compact form. */
    override fun compareTo(other: SriLankaNationalIdentityCard): Int = value.compareTo(other.value)

    /** The [compact] form, without separators. */
    override fun toString(): String = value

    companion object {
        /**
         * Validates a National Identity Card Number (NIC) (Sri Lanka). The value is first
         * reduced to its [compact] form; the rules then run in order and the first one broken is
         * returned. The errors this identifier can report, in that order:
         *
         * - [ErrorKind.CHARACTERS]: a character outside the identifier's alphabet, such as a letter
         *   where only digits belong, a lower-case letter, or a symbol.
         * - [ErrorKind.STRUCTURE]: a rule of the scheme is broken, such as an unassigned prefix, a
         *   reserved block, a region code that does not exist, or a serial that is never issued.
         * - [ErrorKind.LENGTH]: too few or too many characters once separators are removed.
         * - [ErrorKind.DATE]: the embedded date of birth is not a real calendar date.
         *
         * @param value the identifier as typed or stored, with or without separators
         * @return null when every rule passes, otherwise the first rule broken. A passing value is
         *     well formed; it is not proof that the identifier was issued.
         */
        @JvmStatic
        fun validate(value: String): ErrorKind? =
            // Separators are removed first, then the identifier's own rules run on what remains.
            validateCompact(compactUnchecked(value))

        /**
         * True when [validate] accepts the identifier.
         *
         * @param value the identifier as typed or stored
         */
        @JvmStatic
        fun isValid(value: String): Boolean = validate(value) == null

        /**
         * The identifier with its separators (space, dot, dash, slash) removed; nothing else is
         * touched.
         *
         * [validate] calls this first, and [SriLankaNationalIdentityCard] stores its result. It
         * never fails on a string: validation, not normalization, decides whether a value is
         * acceptable. Applying it twice gives the same result as applying it once.
         *
         * @param value the identifier as typed or stored
         * @return the compact form
         */
        @JvmStatic
        fun compact(value: String): String = compactUnchecked(value)

        /**
         * Validates the identifier and keeps its [compact] form.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier
         * @throws IdentifierException naming the first rule broken
         */
        @JvmStatic
        fun parse(value: String): SriLankaNationalIdentityCard {
            validate(value)?.let { throw IdentifierException(it) }
            return SriLankaNationalIdentityCard(compactUnchecked(value))
        }

        /**
         * Like [parse], but returns null instead of throwing for an invalid value.
         *
         * @param value the identifier as typed or stored
         * @return the validated identifier, or null
         */
        @JvmStatic
        fun parseOrNull(value: String): SriLankaNationalIdentityCard? = if (isValid(value)) SriLankaNationalIdentityCard(compactUnchecked(value)) else null

        // -------------------------------------------------------------------------------------
        // The validator. It receives the compact form and applies the scheme's rules in order,
        // returning the first rule broken, or null when every rule passes. It returns exactly
        // what the Rust crate's validator returns for the same input.

        private fun validateCompact(s: String): ErrorKind? {
            // Only digits and upper-case letters may appear (the old form ends in V or X).
            if (!isUpperAlnum(s)) {
                return ErrorKind.CHARACTERS
            }
            // Pick out the three-digit day-of-year field according to the form:
            // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
            // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
            // any other length is Length.
            val day = if (s.length == 10 && isDigits(s.substring(0, 9)) && (s[9] == 'V' || s[9] == 'X')) {
                field(s.substring(2, 5))
            } else if (s.length == 12 && isDigits(s)) {
                field(s.substring(4, 7))
            } else if (s.length == 10 || s.length == 12) {
                return ErrorKind.STRUCTURE
            } else {
                return ErrorKind.LENGTH
            }
            // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
            // error. No check digit is applied because none is published.
            return if (day in 1..366 || day in 501..866) null else ErrorKind.DATE
        }

        /** Separators removed; see [compact]. */
        private fun compactUnchecked(value: String): String = stripSeparators(value)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies beyond the Kotlin standard library.

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
private fun stripSeparators(value: String): String =
    value.filter { it != ' ' && it != '.' && it != '-' && it != '/' }

/** True when [s] is non-empty and every character is an ASCII digit. */
private fun isDigits(s: String): Boolean = s.isNotEmpty() && s.all { it in '0'..'9' }

/** True when [s] is non-empty and every character is an ASCII digit or upper-case letter. */
private fun isUpperAlnum(s: String): Boolean =
    s.isNotEmpty() && s.all { it in '0'..'9' || it in 'A'..'Z' }

/** The decimal value of an all-digit string; a value too large for a Long saturates. */
private fun number(s: String): Long {
    var n = 0L
    for (c in s) {
        val d = (c.code - '0'.code) and 0xFFFF
        n = if (n > (Long.MAX_VALUE - d) / 10) Long.MAX_VALUE else n * 10 + d
    }
    return n
}

/** The decimal value of a short all-digit field (a day, a month, a year). */
private fun field(s: String): Int = minOf(number(s), Int.MAX_VALUE.toLong()).toInt()
