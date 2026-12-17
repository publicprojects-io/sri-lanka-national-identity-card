/*
 * sri_lanka_national_identity_card.c: the National Identity Card Number (NIC) (Sri Lanka)
 * validator.
 *
 * The C twin of the Rust crate sri-lanka-national-identity-card; the public API is documented in
 * include/sri_lanka_national_identity_card.h and
 * the contract in spec/index.md. Every helper here is static: the only visible symbols are the
 * sri_lanka_national_identity_card_ functions declared in the header.
 */
#include "sri_lanka_national_identity_card.h"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* The size of the stack buffer validation compacts into. A longer compact form (far longer
 * than any identifier) is built on the heap, so that the answer is the Rust crate's for every
 * input, however long. */
#define COMPACT_STACK_BUFFER 256

/* ---------------------------------------------------------------------------------------------
 * Private helpers. Each identifier library carries its own copy of the helpers it uses, so the
 * libraries share no code and have no dependencies. */

/* Writes byte c at position at of a compact form being built in out (out_size bytes), when it
 * fits with room left for the terminating NUL; otherwise does nothing. Every compact function
 * writes through emit, so a short buffer is never overrun, and returns the full length. */
static void emit(char *out, size_t out_size, size_t at, char c) {
    if (out != NULL && at + 1 < out_size) {
        out[at] = c;
    }
}

/* The identifier (length bytes) with its separators (space, dot, dash, slash) removed; nothing
 * else is touched. Writes what fits into out (see emit) and returns the full length. */
static size_t strip_separators(const char *value, size_t length, char *out, size_t out_size) {
    size_t len = 0;
    for (size_t i = 0; i < length; i++) {
        char c = value[i];
        if (c != ' ' && c != '.' && c != '-' && c != '/') {
            emit(out, out_size, len++, c);
        }
    }
    return len;
}

/* True when byte c is an ASCII digit. */
static bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

/* True when byte c is an ASCII upper-case letter. */
static bool is_upper_letter(char c) {
    return c >= 'A' && c <= 'Z';
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit. */
static bool is_digits(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i])) {
            return false;
        }
    }
    return true;
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit or upper-case letter. */
static bool is_upper_alnum(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i]) && !is_upper_letter(s[i])) {
            return false;
        }
    }
    return true;
}

/* The decimal value of an all-digit string s (n bytes); long input saturates. */
static uint64_t number(const char *s, size_t n) {
    uint64_t value = 0;
    for (size_t i = 0; i < n; i++) {
        uint64_t d = (uint64_t)(unsigned char)((unsigned char)s[i] - '0');
        if (value > (UINT64_MAX - d) / 10) {
            value = UINT64_MAX;
        } else {
            value = value * 10 + d;
        }
    }
    return value;
}

/* The decimal value of a short all-digit field (a day, a month, a year); saturates at
 * UINT32_MAX. */
static uint32_t field(const char *s, size_t n) {
    uint64_t value = number(s, n);
    return value > UINT32_MAX ? UINT32_MAX : (uint32_t)value;
}

/* ---------------------------------------------------------------------------------------------
 * The compact form, built into a caller's buffer. */

static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size);

/* The compact form of value (length bytes) as a NUL-terminated string of *len bytes: in buf
 * (buf_size bytes) when it fits, otherwise in a new heap block that the caller frees. NULL only
 * when that heap allocation fails. */
static char *compact_view(const char *value, size_t length, char *buf, size_t buf_size, size_t *len) {
    size_t n = compact_unchecked(value, length, buf, buf_size);
    *len = n;
    if (n < buf_size) {
        buf[n] = '\0';
        return buf;
    }
    char *heap = malloc(n + 1);
    if (heap == NULL) {
        return NULL;
    }
    (void)compact_unchecked(value, length, heap, n + 1);
    heap[n] = '\0';
    return heap;
}

/* ---------------------------------------------------------------------------------------------
 * The validator. It receives the compact form (s, n bytes; s[n] is NUL) and applies the
 * scheme's rules in order, returning the first rule broken, or SRI_LANKA_NATIONAL_IDENTITY_CARD_OK
 * when every rule passes. It
 * returns exactly what the Rust crate's validator returns for the same input. */

static sri_lanka_national_identity_card_result validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!is_upper_alnum(s, n)) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS;
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    uint32_t day;
    if (n == 10 && is_digits(s, 9) && (s[9] == 'V' || s[9] == 'X')) {
        day = field(s + 2, 3);
    } else if (n == 12 && is_digits(s, n)) {
        day = field(s + 4, 3);
    } else if (n == 10 || n == 12) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE;
    } else {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH;
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if ((day >= 1 && day <= 366) || (day >= 501 && day <= 866)) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_OK;
    }
    return SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE;
}

/* Removes separators; see the public compact function. */
static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size) {
    return strip_separators(value, length, out, out_size);
}

/* ---------------------------------------------------------------------------------------------
 * The public API. */

sri_lanka_national_identity_card_result sri_lanka_national_identity_card_validate(const char *value) {
    if (value == NULL) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS;
    }
    return sri_lanka_national_identity_card_validate_n(value, strlen(value));
}

sri_lanka_national_identity_card_result sri_lanka_national_identity_card_validate_n(const char *value, size_t length) {
    if (value == NULL) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS;
    }
    /* Separators are removed first, then the identifier's own rules run on what remains. */
    char buf[COMPACT_STACK_BUFFER];
    size_t n;
    char *s = compact_view(value, length, buf, sizeof buf, &n);
    if (s == NULL) {
        /* Only a compact form of COMPACT_STACK_BUFFER bytes or more reaches the heap, and no
         * identifier is that long. */
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH;
    }
    sri_lanka_national_identity_card_result result = validate_compact(s, n);
    if (s != buf) {
        free(s);
    }
    return result;
}

bool sri_lanka_national_identity_card_is_valid(const char *value) {
    return sri_lanka_national_identity_card_validate(value) == SRI_LANKA_NATIONAL_IDENTITY_CARD_OK;
}

bool sri_lanka_national_identity_card_is_valid_n(const char *value, size_t length) {
    return sri_lanka_national_identity_card_validate_n(value, length) == SRI_LANKA_NATIONAL_IDENTITY_CARD_OK;
}

size_t sri_lanka_national_identity_card_compact(const char *value, char *out, size_t out_size) {
    return sri_lanka_national_identity_card_compact_n(value, value == NULL ? 0 : strlen(value), out, out_size);
}

size_t sri_lanka_national_identity_card_compact_n(const char *value, size_t length, char *out, size_t out_size) {
    if (out == NULL) {
        out_size = 0;
    }
    size_t n = value == NULL ? 0 : compact_unchecked(value, length, out, out_size);
    if (out_size > 0) {
        out[n < out_size ? n : out_size - 1] = '\0';
    }
    return n;
}

sri_lanka_national_identity_card_result sri_lanka_national_identity_card_parse(const char *value, sri_lanka_national_identity_card_value *out) {
    if (out == NULL) {
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS;
    }
    out->compact[0] = '\0';
    sri_lanka_national_identity_card_result result = sri_lanka_national_identity_card_validate(value);
    if (result != SRI_LANKA_NATIONAL_IDENTITY_CARD_OK) {
        return result;
    }
    if (sri_lanka_national_identity_card_compact(value, out->compact, sizeof out->compact) >= sizeof out->compact) {
        /* Unreachable: no valid compact form is that long. */
        out->compact[0] = '\0';
        return SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH;
    }
    return SRI_LANKA_NATIONAL_IDENTITY_CARD_OK;
}

const char *sri_lanka_national_identity_card_describe(sri_lanka_national_identity_card_result result) {
    switch (result) {
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_OK:
        return "valid";
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_CHARACTERS:
        return "characters that cannot appear in this identifier";
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_LENGTH:
        return "the wrong number of characters";
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_CHECKSUM:
        return "the check digit or check letter does not match";
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_DATE:
        return "an embedded date that is not a real calendar date";
    case SRI_LANKA_NATIONAL_IDENTITY_CARD_STRUCTURE:
        return "a structural rule of the scheme is broken";
    }
    return "unknown result";
}
