package io.publicprojects.kypros_national_passport_number

import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber.Companion.compact
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber.Companion.isValid
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber.Companion.parse
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber.Companion.parseOrNull
import io.publicprojects.kypros_national_passport_number.KyprosNationalPassportNumber.Companion.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class KyprosNationalPassportNumberTest {
    /** Every worked example in spec/index.md, with its documented result (null when valid). */
    private val worked: List<Pair<String, ErrorKind?>> = listOf(
            "K12345678" to null,
            "E123456" to null,
            "E12345678" to ErrorKind.LENGTH,
            "X1234567" to ErrorKind.STRUCTURE,
            "\u00a712345678" to ErrorKind.CHARACTERS,
    )

    /** Asserts the result of validate for one value; a null expected kind means valid. */
    private fun expect(value: String, expected: ErrorKind?) {
        assertEquals(expected, validate(value), value)
    }

    @Test
    fun exampleIsValidAndEveryConstructorAgrees() {
        expect("K12345678", null)
        assertTrue(isValid("K12345678"))
        val id = parse("K12345678")
        assertEquals(compact("K12345678"), id.value)
        assertEquals("K12345678", id.value)
        assertEquals(id.value, id.toString())
        assertEquals(id, parseOrNull("K12345678"))
        assertEquals(id.hashCode(), assertNotNull(parseOrNull("K12345678")).hashCode())
        assertEquals(0, id.compareTo(parse("K12345678")))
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
        val chars = "K12345678".codePoints().toArray().map { String(Character.toChars(it)) }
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
        expect("\u00a712345678", ErrorKind.CHARACTERS)
        val thrown = assertFailsWith<IdentifierException> { parse("\u00a712345678") }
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
    fun acceptsBothGenerations() {
        // An older E-series passport number of seven characters.
        expect("E123456", null)
        // An E-series number with the K-series length is rejected on length.
        expect("E12345678", ErrorKind.LENGTH)
        // X is not a passport series letter.
        expect("X1234567", ErrorKind.STRUCTURE)
    }
}
