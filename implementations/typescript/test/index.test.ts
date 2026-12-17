import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, SriLankaNationalIdentityCard, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["742192757V", { valid: true }],
    ["197419202757", { valid: true }],
    ["743992757V", { valid: false, error: "Date" }],
    ["742192757Q", { valid: false, error: "Structure" }],
    ["742192757", { valid: false, error: "Length" }],
    ["§42192757V", { valid: false, error: "Characters" }],
];

describe("@publicprojects/sri-lanka-national-identity-card-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("742192757V")).toEqual({ valid: true });
        expect(isValid("742192757V")).toBe(true);
        const id = SriLankaNationalIdentityCard.parse("742192757V");
        expect(id.value).toBe(compact("742192757V"));
        expect(id.value).toBe("742192757V");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(SriLankaNationalIdentityCard.tryParse("742192757V")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(SriLankaNationalIdentityCard.parse(compact("742192757V")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(SriLankaNationalIdentityCard.parse(value).value).toBe(compact(value));
        } else {
            expect(() => SriLankaNationalIdentityCard.parse(value)).toThrow(IdentifierError);
            try {
                SriLankaNationalIdentityCard.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(SriLankaNationalIdentityCard.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."742192757V"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "742192757V")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§42192757V");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => SriLankaNationalIdentityCard.parse("§42192757V")).toThrow(IdentifierError);
        try {
            SriLankaNationalIdentityCard.parse("§42192757V");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(SriLankaNationalIdentityCard.tryParse("§42192757V")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => SriLankaNationalIdentityCard.parse(undefined as unknown as string)).toThrow(/^SriLankaNationalIdentityCard\.parse:/);
        expect(() => SriLankaNationalIdentityCard.tryParse(undefined as unknown as string)).toThrow(/^SriLankaNationalIdentityCard\.tryParse:/);
    });
});

describe("@publicprojects/sri-lanka-national-identity-card-with-typescript: scheme-specific cases", () => {
    test("accepts both forms", () => {
        // The twelve-digit form issued since 2016.
        expect(validate("197419202757")).toEqual({ valid: true });
        // Day 399 falls between the male and female ranges.
        expect(validate("743992757V")).toEqual({ valid: false, error: "Date" });
        // The old form must end in V or X.
        expect(validate("742192757Q")).toEqual({ valid: false, error: "Structure" });
    });

    test("covers worked cases", () => {
        expect(validate("742192757")).toEqual({ valid: false, error: "Length" });
    });
});
