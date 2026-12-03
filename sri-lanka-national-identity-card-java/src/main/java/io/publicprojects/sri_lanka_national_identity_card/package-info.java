/**
 * Validate the National Identity Card Number (NIC) of Sri Lanka (ජාතික හැඳුනුම්පත / தேசிய அடையாள அட்டை (National Identity Card number)).
 *
 * <p>Two forms. Before 2016: nine digits and a letter, V or X (742192757V): the two-digit year of
 * birth, the day of the year (with 500 added for women), a serial and a check digit. Since 2016:
 * twelve digits (197419202757): the four-digit year of birth, the same day of the year, a
 * four-digit serial and the check digit. The check-digit algorithm is not published.
 *
 * <p>Two forms. Before 2016: nine digits and V or X: the two-digit year of birth, the day of the year
 * (plus 500 for a woman), a serial and a check digit. Since 2016: twelve digits: the four-digit
 * year, the same day of the year, a four-digit serial and the check digit. The check-digit
 * algorithm is not published, so only the shape and the day of the year (1 to 366, or 501 to 866)
 * are checked.
 *
 * <p>The rules are tried in order and the first one broken is reported:
 *
 * <ul>
 *   <li>{@link ErrorKind#CHARACTERS}: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.</li>
 *   <li>{@link ErrorKind#STRUCTURE}: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.</li>
 *   <li>{@link ErrorKind#LENGTH}: too few or too many characters once separators are removed.</li>
 *   <li>{@link ErrorKind#DATE}: the embedded date of birth is not a real calendar date.</li>
 * </ul>
 *
 * <p>Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A
 * value that passes is well formed; it does not prove that the identifier was issued.
 *
 * <p>This package is the Java twin of the Rust crate {@code sri-lanka-national-identity-card}: same rules, same error
 * kinds, same worked examples. The contract is in {@code spec/index.md}.
 */
package io.publicprojects.sri_lanka_national_identity_card;
