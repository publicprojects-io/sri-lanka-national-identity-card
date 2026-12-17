---
title: "Algorithm: National Identity Card Number (NIC) (Sri Lanka)"
identifier: sri-lanka-national-identity-card
version: 0.1.0
status: accepted
---

# Algorithm: National Identity Card Number (NIC) (Sri Lanka)

This document defines `validate` and `compact` exactly. It is written from the reference
implementation, the Rust crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust) (validator `sri-lanka-national-identity-card`), and
its comments; an implementation that follows it gives the same result as the Rust crate for every
input ([REQ-11](requirements.md#req-11)).

## Conventions

- Strings are sequences of characters (Unicode scalar values). `len(s)` is the number of
  **bytes** of the UTF-8 encoding of `s`; once a step has established that `s` is all ASCII,
  bytes and characters coincide. Where a length is measured before the ASCII check, the steps
  say so.
- Positions are 0-based. `s[i]` is the character at position `i`; `s[a..b]` is the characters
  at positions `a` to `b - 1`; `s[a..]` runs to the end.
- `report K` stops and returns the error kind `K`; `accept` stops and returns success. `x mod n`
  is the non-negative remainder. Integer arithmetic is exact unless a step says otherwise.
- `code(c)` is the code point of a character; `utf8(s)` is the sequence of bytes of the UTF-8
  encoding of `s`. Character tests are ASCII-only: a digit is `0`-`9`,
  an upper-case letter is `A`-`Z`, and no other Unicode digit or letter qualifies.
- Helpers called by name are defined in [Helpers](#helpers) at the end.

## Overview

```text
function validate(value):
    return validate_compact(compact(value))

function is_valid(value):
    return validate(value) is success
```

Normalization: `compact(value) = strip_separators(value)`: every space, full stop `.`, hyphen-minus `-` and solidus `/` is removed; nothing else is touched. See [strip_separators](#strip_separators).

Summary of the rules: Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year, the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

The error kinds this identifier can report, in the order its rules first reach them:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
3. `Length`: too few or too many characters once separators are removed.
4. `Date`: the embedded date of birth is not a real calendar date.

## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

The check-digit algorithm is not published, so no checksum is applied; only the shape and the
day of the year are checked.

1. **Characters.** `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case
   letters), else report `Characters`.
2. **Form.** `s` is ASCII now, so `len(s)` counts characters.
   - Old form: `len(s)` is 10, `s[0..9]` are digits and `s[9]` is `V` or `X`; the day field
     is `day = field(s[2..5])`.
   - New form: `len(s)` is 12 and all of `s` is digits; `day = field(s[4..7])`.
   - Otherwise, if `len(s)` is 10 or 12, report `Structure`; for any other length report
     `Length`.
3. **Day of the year.** `day` must be 1 to 366 (men) or 501 to 866 (women, 500 added), else
   report `Date`.
4. Accept.

## Pseudocode

```text
function validate_compact(s):
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if len(s) == 10 and is_digits(s[..9]) and s[9] in "VX":
        day = field(s[2..5])
    else if len(s) == 12 and is_digits(s):
        day = field(s[4..7])
    else if len(s) == 10 or len(s) == 12:
        report Structure                                       # Structure
    else:
        report Length                                          # Length
    if not ((1 <= day <= 366) or (501 <= day <= 866)):
        report Date                                            # Date
    accept
```

## Notes

- The day of the year is not checked against the year (366 is allowed in any year), and the
  year itself is not checked.
- Examples: `742192757V` and `197419202757` are valid; `743992757V` (day 399) is `Date`;
  `742192757Q` is `Structure`.
- Lower-case `v`/`x` and non-ASCII characters are `Characters`.

## Helpers

The shared helpers this algorithm uses, with the same names and meaning as in the reference
implementation.

### strip_separators

`strip_separators(value) -> string`

The value with every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` removed. Every
other character, including other whitespace and non-ASCII characters, is kept in order.

```text
function strip_separators(value):
    out = ""
    for each character c of value:
        if c is not one of ' ', '.', '-', '/':
            out = out + c
    return out
```

### is_digits

`is_digits(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit `0`-`9`.

```text
function is_digits(s):
    return len(s) > 0 and every character of s is in '0'..'9'
```

### is_upper_alnum

`is_upper_alnum(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit or an ASCII upper-case letter.

```text
function is_upper_alnum(s):
    return len(s) > 0 and every character of s is in '0'..'9' or 'A'..'Z'
```

### number

`number(s) -> unsigned 64-bit integer`

The decimal value of an all-digit string. The computation saturates: a value above
2^64 - 1 (18446744073709551615) gives 2^64 - 1 instead of overflowing. Each byte `b` contributes
`(b - 48) mod 256`, as in `digits_of`; for an all-digit string that is its digit value.

```text
function number(s):
    n = 0
    for each byte b of utf8(s):
        n = min(n * 10, 2^64 - 1)                     # saturating multiply
        n = min(n + (b - 48) mod 256, 2^64 - 1)       # saturating add
    return n
```

### field

`field(s) -> unsigned 32-bit integer`

The decimal value of a short all-digit field (a day, a month, a year): `number(s)`, or
2^32 - 1 (4294967295) when that does not fit in 32 bits.

```text
function field(s):
    n = number(s)
    return n if n <= 2^32 - 1 else 2^32 - 1
```

## Source

The reference implementation is section `sri-lanka-national-identity-card` of `generator/defs/sri-lanka-national-identity-card/defs/rust.rs` in the Rust
generator, emitted as the crate [`sri-lanka-national-identity-card`](https://github.com/publicprojects-io/sri-lanka-national-identity-card/tree/main/implementations/rust).
