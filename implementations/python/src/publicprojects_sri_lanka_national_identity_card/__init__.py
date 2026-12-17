"""
Validate the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை
(National Identity Card number)).

Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of birth,
the day of the year (with 500 added for women), a serial and a check digit. Since 2016: twelve
digits (197419202757): the four-digit year of birth, the same day of the year, a four-digit serial
and the check digit. The check-digit algorithm is not published.

Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
(plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit year,
the same day of the year, a four-digit serial and the check digit. The check-digit algorithm is not
published, so only the shape and the day of the year (1 to 366, or 501 to 866) are checked.

The rules are tried in order and the first one broken is reported:

- ``CHARACTERS``: a character outside the identifier's alphabet, such as a letter where only digits
  belong, a lower-case letter, or a symbol.
- ``STRUCTURE``: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a
  region code that does not exist, or a serial that is never issued.
- ``LENGTH``: too few or too many characters once separators are removed.
- ``DATE``: the embedded date of birth is not a real calendar date.

Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
that passes is well formed; it does not prove that the identifier was issued.

Example::

    from publicprojects_sri_lanka_national_identity_card import (
        SriLankaNationalIdentityCard,
        validate,
    )

    validate("742192757V")  # None
    number = SriLankaNationalIdentityCard.parse("742192757V")
    number.value  # "742192757V"

This package is the Python twin of the Rust crate sri-lanka-national-identity-card: same rules, same
error kinds, same worked examples. The contract is in spec/index.md.
"""

from __future__ import annotations

import enum
import functools
from typing import final

__all__ = [
    "ErrorKind",
    "IdentifierError",
    "SriLankaNationalIdentityCard",
    "compact",
    "is_valid",
    "validate",
]

__version__ = "0.1.1"


class ErrorKind(enum.Enum):
    """
    Why an identifier failed validation: which rule it broke.

    :func:`validate` reports the first rule broken. The members are the same in every
    identifier package of this family, and match the Rust crates' ``Error`` variants; a
    member's value is the Rust variant name. A member carries no part of the rejected input,
    so it is safe to log.
    """

    #: Characters that cannot appear in this identifier. For this identifier: a character outside
    #: the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or
    #: a symbol.
    CHARACTERS = "Characters"

    #: The wrong number of characters. For this identifier: too few or too many characters once
    #: separators are removed.
    LENGTH = "Length"

    #: The check digit or check letter does not match. Never reported by this identifier; it exists
    #: so that every identifier package has the same error kinds.
    CHECKSUM = "Checksum"

    #: An embedded date of birth that is not a real calendar date. For this identifier: the embedded
    #: date of birth is not a real calendar date.
    DATE = "Date"

    #: Another structural rule of the scheme (an unassigned prefix, a reserved block, an impossible
    #: serial). For this identifier: a rule of the scheme is broken, such as an unassigned prefix, a
    #: reserved block, a region code that does not exist, or a serial that is never issued.
    STRUCTURE = "Structure"

    @property
    def description(self) -> str:
        """
        A short lower-case description of the rule, the same text as the Rust crate's
        ``Display``. It never contains any part of the input.
        """
        return _DESCRIPTIONS[self]


_DESCRIPTIONS: dict[ErrorKind, str] = {
    ErrorKind.CHARACTERS: "characters that cannot appear in this identifier",
    ErrorKind.LENGTH: "the wrong number of characters",
    ErrorKind.CHECKSUM: "the check digit or check letter does not match",
    ErrorKind.DATE: "an embedded date that is not a real calendar date",
    ErrorKind.STRUCTURE: "a structural rule of the scheme is broken",
}


class IdentifierError(ValueError):
    """
    Raised by :meth:`SriLankaNationalIdentityCard.parse` for a value that :func:`validate` rejects.

    Its :attr:`kind` names the rule broken and its message is that rule's
    :attr:`ErrorKind.description`; neither contains any part of the input, so it is safe to log.
    """

    kind: ErrorKind
    """The rule the value broke."""

    def __init__(self, kind: ErrorKind) -> None:
        super().__init__(kind.description)
        self.kind = kind

    def __reduce__(self) -> tuple[type[IdentifierError], tuple[ErrorKind]]:
        return (IdentifierError, (self.kind,))


def _require_str(value: object) -> None:
    """Raise TypeError for a value that is not a string, without echoing the value."""
    if not isinstance(value, str):
        raise TypeError(f"expected str, got {type(value).__name__}")


def validate(value: str) -> ErrorKind | None:
    """
    Validate a National Identity Card Number (NIC) (Sri Lanka). The value is first reduced to its
    compact form; the rules then run in order and the first one broken is returned.

    Returns None when every rule passes. A passing value is well formed; it is not proof that
    the identifier was issued.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    _require_str(value)
    # Separators are removed first, then the identifier's own rules run on what remains.
    return _validate_compact(_compact_unchecked(value))


def is_valid(value: str) -> bool:
    """
    True when :func:`validate` accepts the identifier.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    return validate(value) is None


def compact(value: str) -> str:
    """
    The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

    :func:`validate` calls this first, and :class:`SriLankaNationalIdentityCard` stores its result.
    It never fails on a string: validation, not normalization, decides whether a value is
    acceptable. Applying it twice gives the same result as applying it once.

    :raises TypeError: if ``value`` is not a ``str``.
    """
    _require_str(value)
    return _compact_unchecked(value)


@final
@functools.total_ordering
class SriLankaNationalIdentityCard:
    """
    A National Identity Card Number (NIC) (Sri Lanka) that has passed validate, held in its compact
    form.

    Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
    (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
    year, the same day of the year, a four-digit serial and the check digit. The check-digit
    algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
    are checked.

    Constructing one validates first (``SriLankaNationalIdentityCard(value)`` and :meth:`parse`
    raise :class:`IdentifierError`; :meth:`try_parse` returns None), so holding one proves the value
    is well formed. Instances are immutable. Equality, hashing and ordering use the compact form, so
    two spellings of the same identifier are equal.
    """

    __slots__ = ("_value",)

    _value: str

    def __init__(self, value: str) -> None:
        """
        Validate ``value`` and keep its compact form.

        :raises IdentifierError: naming the first rule broken.
        :raises TypeError: if ``value`` is not a ``str``.
        """
        kind = validate(value)
        if kind is not None:
            raise IdentifierError(kind)
        object.__setattr__(self, "_value", _compact_unchecked(value))

    @classmethod
    def parse(cls, value: str) -> SriLankaNationalIdentityCard:
        """
        Validate the identifier and keep its compact form.

        :raises IdentifierError: naming the first rule broken.
        :raises TypeError: if ``value`` is not a ``str``.
        """
        return cls(value)

    @classmethod
    def try_parse(cls, value: str) -> SriLankaNationalIdentityCard | None:
        """
        Like :meth:`parse`, but return None instead of raising for an invalid value.

        :raises TypeError: if ``value`` is not a ``str``.
        """
        return cls(value) if is_valid(value) else None

    @property
    def value(self) -> str:
        """The identifier in its compact form."""
        return self._value

    def __str__(self) -> str:
        """The compact form, without separators."""
        return self._value

    def __repr__(self) -> str:
        return f"SriLankaNationalIdentityCard({self._value!r})"

    def __eq__(self, other: object) -> bool:
        """True when both hold the same compact form."""
        if not isinstance(other, SriLankaNationalIdentityCard):
            return NotImplemented
        return self._value == other._value

    def __lt__(self, other: object) -> bool:
        """Orders by the compact form."""
        if not isinstance(other, SriLankaNationalIdentityCard):
            return NotImplemented
        return self._value < other._value

    def __hash__(self) -> int:
        return hash(self._value)

    def __setattr__(self, name: str, value: object) -> None:
        raise AttributeError("SriLankaNationalIdentityCard is immutable")

    def __delattr__(self, name: str) -> None:
        raise AttributeError("SriLankaNationalIdentityCard is immutable")

    def __reduce__(self) -> tuple[type[SriLankaNationalIdentityCard], tuple[str]]:
        return (SriLankaNationalIdentityCard, (self._value,))


# ---------------------------------------------------------------------------------------------
# The validator. It receives the compact form and applies the scheme's rules in order,
# returning the first rule broken, or None when every rule passes. It returns exactly what the
# Rust crate's validator returns for the same input.


def _validate_compact(s: str) -> ErrorKind | None:
    # Only digits and upper-case letters may appear (the old form ends in V or X).
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # Pick out the three-digit day-of-year field according to the form:
    # old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    # new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    # any other length is Length.
    if len(s) == 10 and _is_digits(s[:9]) and s[9] in "VX":
        day = _field(s[2:5])
    elif len(s) == 12 and _is_digits(s):
        day = _field(s[4:7])
    elif len(s) in (10, 12):
        return ErrorKind.STRUCTURE
    else:
        return ErrorKind.LENGTH
    # The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    # error. No check digit is applied because none is published.
    return None if 1 <= day <= 366 or 501 <= day <= 866 else ErrorKind.DATE


def _compact_unchecked(value: str) -> str:
    """Separators removed; see compact."""
    return _strip_separators(value)


# ---------------------------------------------------------------------------------------------
# Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
# packages share no code and have no dependencies.


def _strip_separators(value: str) -> str:
    """The identifier with its separators (space, dot, dash, slash) removed; nothing else is
    touched."""
    return "".join(c for c in value if c not in " .-/")


def _is_digits(s: str) -> bool:
    """True when ``s`` is non-empty and every character is an ASCII digit."""
    return s != "" and all("0" <= c <= "9" for c in s)


def _is_upper_alnum(s: str) -> bool:
    """True when ``s`` is non-empty and every character is an ASCII digit or upper-case
    letter."""
    return s != "" and all("0" <= c <= "9" or "A" <= c <= "Z" for c in s)


def _number(s: str) -> int:
    """The decimal value of an all-digit string; a value too large for a Rust u64 saturates,
    as the Rust twin's does."""
    n = 0
    for c in s:
        n = min(n * 10 + (ord(c) - 48), 18446744073709551615)
    return n


def _field(s: str) -> int:
    """The decimal value of a short all-digit field (a day, a month, a year); saturates at the
    largest Rust u32, as the Rust twin's does."""
    return min(_number(s), 4294967295)
