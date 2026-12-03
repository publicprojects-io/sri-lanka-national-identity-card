/**
 * # National Identity Card Number (NIC) — Sri Lanka
 *
 * Validate the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள
 * அட்டை (National Identity Card number)).
 *
 * Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
 * birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
 * twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
 * four-digit serial and the check digit. The check-digit algorithm is not published.
 *
 * **Where to find it:** Printed on the National Identity Card issued by the Department for
 * Registration of Persons, and asked for by banks, employers and state services.
 *
 * | | |
 * |---|---|
 * | Country | Sri Lanka (ශ්‍රී ලංකා / இலங்கை (Śrī Laṅkā / Ilaṅkai)), ISO 3166 code `LK` |
 * | Identifier | National Identity Card Number (NIC) |
 * | Native name | ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number) |
 * | Check digit | none published; format rules only |
 *
 * ## Format
 *
 * Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
 * birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
 * twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
 * four-digit serial and the check digit. The check-digit algorithm is not published.
 *
 * ## Validation rules
 *
 * Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
 * (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
 * year, the same day of the year, a four-digit serial and the check digit. The check-digit
 * algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
 * are checked.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Date"`: the embedded date of birth is not a real calendar date.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, SriLankaNationalIdentityCard } from "@publicprojects/sri-lanka-national-identity-card-with-javascript";
 *
 * validate("742192757V"); // { valid: true }
 * SriLankaNationalIdentityCard.parse("742192757V").value; // "742192757V"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `sri-lanka-national-identity-card`: same
 * rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @module
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: never reported by this identifier.
 * - `"Date"`: reported for the embedded date of birth is not a real calendar date.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * @typedef {"Characters" | "Length" | "Checksum" | "Date" | "Structure"} ErrorKind
 */

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 *
 * @typedef {{ readonly valid: true } | { readonly valid: false; readonly error: ErrorKind }} ValidationResult
 */

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```js
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 *
 * @type {Readonly<Record<ErrorKind, string>>}
 */
export const ERROR_MESSAGES = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * Thrown by {@link SriLankaNationalIdentityCard.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```js
 * try {
 *     SriLankaNationalIdentityCard.parse("§42192757V");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /**
     * @param {ErrorKind} kind - The rule the value broke.
     */
    constructor(kind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        /**
         * The rule the value broke.
         *
         * @readonly
         * @type {ErrorKind}
         */
        this.kind = kind;
    }
}

/**
 * The one valid result, shared because it carries no data.
 *
 * @type {ValidationResult}
 */
const VALID = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @param {unknown} value - The argument to check.
 * @param {string} name - The function name, for the error message.
 * @returns {string} The value, now known to be a string.
 * @throws {TypeError} when `value` is not a string.
 */
function requireString(value, name) {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a National Identity Card Number (NIC) (Sri Lanka).
 *
 * Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
 * (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
 * year, the same day of the year, a four-digit serial and the check digit. The check-digit
 * algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
 * are checked.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Date"`: the embedded date of birth is not a real calendar date.
 *
 * @example
 * ```js
 * validate("742192757V"); // { valid: true }
 * validate("§42192757V"); // { valid: false, error: "Characters" }
 * ```
 *
 * @param {string} value - The identifier as typed or stored, with or without separators.
 * @returns {ValidationResult} `{ valid: true }`, or `{ valid: false, error }` naming the first
 *   rule broken. A valid value is well formed; it is not proof that the identifier was issued.
 * @throws {TypeError} when `value` is not a string.
 */
export function validate(value) {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @example
 * ```js
 * isValid("742192757V"); // true
 * isValid(""); // false
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {boolean} Whether the identifier is well formed.
 * @throws {TypeError} when `value` is not a string.
 */
export function isValid(value) {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link SriLankaNationalIdentityCard} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @example
 * ```js
 * compact("742192757V"); // "742192757V"
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {string} The compact form.
 * @throws {TypeError} when `value` is not a string.
 */
export function compact(value) {
    return compactUnchecked(requireString(value, "compact"));
}

/** Proves that a call to the {@link SriLankaNationalIdentityCard} constructor comes from this module. */
const CONSTRUCT = Symbol("SriLankaNationalIdentityCard");

/**
 * A National Identity Card Number (NIC) (Sri Lanka) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link SriLankaNationalIdentityCard.parse} and
 * {@link SriLankaNationalIdentityCard.tryParse}, and both validate first, so holding a `SriLankaNationalIdentityCard` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```js
 * const id = SriLankaNationalIdentityCard.parse("742192757V");
 * id.value; // "742192757V"
 * String(id); // "742192757V"
 * JSON.stringify({ id }); // "{\"id\":\"742192757V\"}"
 * ```
 */
export class SriLankaNationalIdentityCard {
    /** @type {string} */
    #value;

    /**
     * Private: use {@link SriLankaNationalIdentityCard.parse} or {@link SriLankaNationalIdentityCard.tryParse}.
     *
     * @private
     * @param {symbol} token - The module's private construction token.
     * @param {string} value - The compact form of a valid identifier.
     * @throws {TypeError} when called from outside this module.
     */
    constructor(token, value) {
        if (token !== CONSTRUCT) {
            throw new TypeError("SriLankaNationalIdentityCard: use SriLankaNationalIdentityCard.parse or SriLankaNationalIdentityCard.tryParse");
        }
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @example
     * ```js
     * SriLankaNationalIdentityCard.parse("742192757V").value; // "742192757V"
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {SriLankaNationalIdentityCard} The validated identifier.
     * @throws {IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws {TypeError} when `value` is not a string.
     */
    static parse(value) {
        const normalized = compactUnchecked(requireString(value, "SriLankaNationalIdentityCard.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new SriLankaNationalIdentityCard(CONSTRUCT, normalized);
    }

    /**
     * Like {@link SriLankaNationalIdentityCard.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @example
     * ```js
     * SriLankaNationalIdentityCard.tryParse("§42192757V"); // undefined
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {SriLankaNationalIdentityCard | undefined} The validated identifier, or `undefined` when it is invalid.
     * @throws {TypeError} when `value` is not a string.
     */
    static tryParse(value) {
        const normalized = compactUnchecked(requireString(value, "SriLankaNationalIdentityCard.tryParse"));
        return validateCompact(normalized) === null ? new SriLankaNationalIdentityCard(CONSTRUCT, normalized) : undefined;
    }

    /**
     * The identifier in its {@link compact} form.
     *
     * @returns {string}
     */
    get value() {
        return this.#value;
    }

    /**
     * True when both hold the same identifier (compared in {@link compact} form).
     *
     * @param {unknown} other - The identifier to compare with.
     * @returns {boolean}
     */
    equals(other) {
        return other instanceof SriLankaNationalIdentityCard && this.#value === other.#value;
    }

    /**
     * The {@link compact} form, without separators.
     *
     * @returns {string}
     */
    toString() {
        return this.#value;
    }

    /**
     * The {@link compact} form, so `JSON.stringify` writes the identifier as a string.
     *
     * @returns {string}
     */
    toJSON() {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

/**
 * The scheme's rules, applied in order to the compact form: the first rule broken, or `null`
 * when every rule passes. Returns exactly what the Rust crate's `validate_compact` returns.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function validateCompact(s) {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!isUpperAlnum(s)) return "Characters";
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    let day;
    if (s.length === 10 && isDigits(s.slice(0, 9)) && (s[9] === "V" || s[9] === "X")) {
        day = field(s.slice(2, 5));
    } else if (s.length === 12 && isDigits(s)) {
        day = field(s.slice(4, 7));
    } else if (s.length === 10 || s.length === 12) {
        return "Structure";
    } else {
        return "Length";
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    return (day >= 1 && day <= 366) || (day >= 501 && day <= 866) ? null : "Date";
}

/**
 * Separators removed; see the exported `compact`.
 *
 * @param {string} value
 * @returns {string}
 */
function compactUnchecked(value) {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies.

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param {string} value
 * @returns {string}
 */
function stripSeparators(value) {
    return value.replace(/[ .\-/]/g, "");
}

/**
 * True when `s` is non-empty and every character is an ASCII digit.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isDigits(s) {
    return /^[0-9]+$/.test(s);
}

/**
 * True when `s` is non-empty and every character is an ASCII digit or upper-case letter.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isUpperAlnum(s) {
    return /^[0-9A-Z]+$/.test(s);
}

/**
 * The decimal value of an all-digit string (callers keep it under 16 digits, where it is
 * exact). Like the Rust `u64`, a value too large saturates, here at 2^64, so it never becomes
 * `Infinity`.
 *
 * @param {string} s
 * @returns {number}
 */
function number(s) {
    let n = 0;
    for (let i = 0; i < s.length; i++) n = Math.min(n * 10 + (s.charCodeAt(i) - 48), 2 ** 64);
    return n;
}

/**
 * The decimal value of a short all-digit field (a day, a month, a year). Like the Rust `u32`, a
 * value too large saturates at 2^32 - 1.
 *
 * @param {string} s
 * @returns {number}
 */
function field(s) {
    return Math.min(number(s), 4294967295);
}
