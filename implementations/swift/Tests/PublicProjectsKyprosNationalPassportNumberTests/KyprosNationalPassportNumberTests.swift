import Foundation
import XCTest
import PublicProjectsKyprosNationalPassportNumber

final class KyprosNationalPassportNumberTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("K12345678", nil),
        ("E123456", nil),
        ("E12345678", .length),
        ("X1234567", .structure),
        ("§12345678", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(KyprosNationalPassportNumber.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("K12345678", nil)
        XCTAssertTrue(KyprosNationalPassportNumber.isValid("K12345678"))
        let id = try KyprosNationalPassportNumber.parse("K12345678")
        sameBytes(id.value, KyprosNationalPassportNumber.compact("K12345678"))
        sameBytes(id.value, "K12345678")
        sameBytes(id.description, id.value)
        XCTAssertEqual(KyprosNationalPassportNumber("K12345678"), id)
        XCTAssertEqual(KyprosNationalPassportNumber(id.description), id)
        XCTAssertEqual(try KyprosNationalPassportNumber.parse(KyprosNationalPassportNumber.compact("K12345678")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try KyprosNationalPassportNumber.parse(KyprosNationalPassportNumber.compact("K12345678"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"K12345678\"]")
        XCTAssertEqual(try JSONDecoder().decode([KyprosNationalPassportNumber].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([KyprosNationalPassportNumber].self, from: Data("[\"§12345678\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(KyprosNationalPassportNumber.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(KyprosNationalPassportNumber(value) == nil, want != nil)
            do {
                let id = try KyprosNationalPassportNumber.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, KyprosNationalPassportNumber.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = KyprosNationalPassportNumber.compact(value)
            sameBytes(KyprosNationalPassportNumber.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("K12345678".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = KyprosNationalPassportNumber.validate(value)
                _ = KyprosNationalPassportNumber.compact(value)
                _ = KyprosNationalPassportNumber(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = KyprosNationalPassportNumber.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = KyprosNationalPassportNumber.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = KyprosNationalPassportNumber.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = KyprosNationalPassportNumber.validate("§12345678")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testAcceptsBothGenerations() {
        // An older E-series passport number of seven characters.
        expect("E123456", nil)
        // An E-series number with the K-series length is rejected on length.
        expect("E12345678", .length)
        // X is not a passport series letter.
        expect("X1234567", .structure)
    }
}
