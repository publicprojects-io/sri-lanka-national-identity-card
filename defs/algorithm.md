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
