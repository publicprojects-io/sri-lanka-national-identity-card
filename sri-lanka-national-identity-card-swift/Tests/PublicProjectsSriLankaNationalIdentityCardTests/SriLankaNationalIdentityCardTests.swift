import Foundation
import XCTest
import PublicProjectsSriLankaNationalIdentityCard

final class SriLankaNationalIdentityCardTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("742192757V", nil),
        ("197419202757", nil),
        ("743992757V", .date),
        ("742192757Q", .structure),
        ("742192757", .length),
        ("§42192757V", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(SriLankaNationalIdentityCard.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("742192757V", nil)
        XCTAssertTrue(SriLankaNationalIdentityCard.isValid("742192757V"))
        let id = try SriLankaNationalIdentityCard.parse("742192757V")
        sameBytes(id.value, SriLankaNationalIdentityCard.compact("742192757V"))
        sameBytes(id.value, "742192757V")
        sameBytes(id.description, id.value)
        XCTAssertEqual(SriLankaNationalIdentityCard("742192757V"), id)
        XCTAssertEqual(SriLankaNationalIdentityCard(id.description), id)
        XCTAssertEqual(try SriLankaNationalIdentityCard.parse(SriLankaNationalIdentityCard.compact("742192757V")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try SriLankaNationalIdentityCard.parse(SriLankaNationalIdentityCard.compact("742192757V"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"742192757V\"]")
        XCTAssertEqual(try JSONDecoder().decode([SriLankaNationalIdentityCard].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([SriLankaNationalIdentityCard].self, from: Data("[\"§42192757V\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(SriLankaNationalIdentityCard.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(SriLankaNationalIdentityCard(value) == nil, want != nil)
            do {
                let id = try SriLankaNationalIdentityCard.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, SriLankaNationalIdentityCard.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = SriLankaNationalIdentityCard.compact(value)
            sameBytes(SriLankaNationalIdentityCard.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("742192757V".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = SriLankaNationalIdentityCard.validate(value)
                _ = SriLankaNationalIdentityCard.compact(value)
                _ = SriLankaNationalIdentityCard(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = SriLankaNationalIdentityCard.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = SriLankaNationalIdentityCard.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = SriLankaNationalIdentityCard.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = SriLankaNationalIdentityCard.validate("§42192757V")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testAcceptsBothForms() {
        // The twelve-digit form issued since 2016.
        expect("197419202757", nil)
        // Day 399 falls between the male and female ranges.
        expect("743992757V", .date)
        // The old form must end in V or X.
        expect("742192757Q", .structure)
    }

    func testCoversWorkedCases() {
        expect("742192757", .length)
    }
}
