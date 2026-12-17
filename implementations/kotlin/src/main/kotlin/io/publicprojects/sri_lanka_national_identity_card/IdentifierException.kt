package io.publicprojects.sri_lanka_national_identity_card

/**
 * Thrown by [SriLankaNationalIdentityCard.parse] for a value that [SriLankaNationalIdentityCard.validate] rejects. Its [kind] names the rule
 * broken and its message is that rule's [ErrorKind.description]; neither contains any part of the
 * input, so it is safe to log.
 *
 * @property kind The rule the value broke.
 */
class IdentifierException(val kind: ErrorKind) : IllegalArgumentException(kind.description)
