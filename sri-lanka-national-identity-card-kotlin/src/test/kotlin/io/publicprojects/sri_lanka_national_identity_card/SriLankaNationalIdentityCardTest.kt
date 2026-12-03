package io.publicprojects.sri_lanka_national_identity_card

import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard.Companion.compact
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard.Companion.isValid
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard.Companion.parse
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard.Companion.parseOrNull
import io.publicprojects.sri_lanka_national_identity_card.SriLankaNationalIdentityCard.Companion.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class SriLankaNationalIdentityCardTest {
    /** Every worked example in spec/index.md, with its documented result (null when valid). */
    private val worked: List<Pair<String, ErrorKind?>> = listOf(
            "742192757V" to null,
            "197419202757" to null,
            "743992757V" to ErrorKind.DATE,
            "742192757Q" to ErrorKind.STRUCTURE,
            "742192757" to ErrorKind.LENGTH,
            "\u00a742192757V" to ErrorKind.CHARACTERS,
    )

    /** Asserts the result of validate for one value; a null expected kind means valid. */
    private fun expect(value: String, expected: ErrorKind?) {
        assertEquals(expected, validate(value), value)
    }

    @Test
    fun exampleIsValidAndEveryConstructorAgrees() {
        expect("742192757V", null)
        assertTrue(isValid("742192757V"))
        val id = parse("742192757V")
        assertEquals(compact("742192757V"), id.value)
        assertEquals("742192757V", id.value)
        assertEquals(id.value, id.toString())
        assertEquals(id, parseOrNull("742192757V"))
        assertEquals(id.hashCode(), assertNotNull(parseOrNull("742192757V")).hashCode())
        assertEquals(0, id.compareTo(parse("742192757V")))
    }

    @Test
    fun workedExamples() {
        for ((value, expected) in worked) {
            expect(value, expected)
            assertEquals(expected == null, isValid(value), value)
            if (expected == null) {
                assertEquals(compact(value), parse(value).value, value)
            } else {
                val thrown = assertFailsWith<IdentifierException>(value) { parse(value) }
                assertEquals(expected, thrown.kind, value)
                assertNull(parseOrNull(value), value)
            }
        }
    }

    @Test
    fun compactIsIdempotent() {
        for ((value, expected) in worked) {
            val once = compact(value)
            assertEquals(once, compact(once), value)
            expect(once, expected)
        }
    }

    @Test
    fun validationIsTotal() {
        val chars = "742192757V".codePoints().toArray().map { String(Character.toChars(it)) }
        for (i in chars.indices) {
            for (replacement in listOf("\u00e9", "\u20ac", "\ud835\udfd8", "\u0000", "a", "Z", "-", " ")) {
                val value = chars.toMutableList().also { it[i] = replacement }.joinToString("")
                validate(value)
                compact(value)
            }
        }
        for (i in 0 until chars.size - 1) {
            for (replacement in listOf("\u00e9", "\u00df", "\u00d1", "\ud835\udfd8")) {
                val value = chars.subList(0, i).joinToString("") + replacement +
                    chars.subList(i + 2, chars.size).joinToString("")
                validate(value)
            }
        }
        for (n in 0 until 40) {
            for (c in listOf("0", "9", "A", "\u00e9", "\u20ac", "\u00a7")) {
                validate(c.repeat(n))
            }
        }
    }

    @Test
    fun errorsNameTheRuleAndNeverEchoTheInput() {
        expect("\u00a742192757V", ErrorKind.CHARACTERS)
        val thrown = assertFailsWith<IdentifierException> { parse("\u00a742192757V") }
        assertEquals(ErrorKind.CHARACTERS, thrown.kind)
        assertEquals(ErrorKind.CHARACTERS.description, thrown.message)
        assertFalse(assertNotNull(thrown.message).contains("\u00a7"))
        assertEquals("the check digit or check letter does not match", ErrorKind.CHECKSUM.description)
        assertEquals(
            listOf(ErrorKind.CHARACTERS, ErrorKind.LENGTH, ErrorKind.CHECKSUM, ErrorKind.DATE, ErrorKind.STRUCTURE),
            ErrorKind.entries.toList(),
        )
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    @Test
    fun acceptsBothForms() {
        // The twelve-digit form issued since 2016.
        expect("197419202757", null)
        // Day 399 falls between the male and female ranges.
        expect("743992757V", ErrorKind.DATE)
        // The old form must end in V or X.
        expect("742192757Q", ErrorKind.STRUCTURE)
    }

    @Test
    fun coversWorkedCases() {
        expect("742192757", ErrorKind.LENGTH)
    }
}
