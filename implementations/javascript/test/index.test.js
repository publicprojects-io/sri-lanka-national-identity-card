import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, SriLankaNationalIdentityCard, validate } from "../src/index.js";

/** @typedef {import("../src/index.js").ValidationResult} ValidationResult */

/**
 * Every worked example in spec/index.md, with its documented result.
 *
 * @type {ReadonlyArray<readonly [string, ValidationResult]>}
 */
const WORKED = [
    ["742192757V", { valid: true }],
    ["197419202757", { valid: true }],
    ["743992757V", { valid: false, error: "Date" }],
    ["742192757Q", { valid: false, error: "Structure" }],
    ["742192757", { valid: false, error: "Length" }],
    ["§42192757V", { valid: false, error: "Characters" }],
];

describe("@publicprojects/sri-lanka-national-identity-card-with-javascript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        assert.deepEqual(validate("742192757V"), { valid: true });
        assert.equal(isValid("742192757V"), true);
        const id = SriLankaNationalIdentityCard.parse("742192757V");
        assert.equal(id.value, compact("742192757V"));
        assert.equal(id.value, "742192757V");
        assert.equal(String(id), id.value);
        assert.equal(JSON.parse(JSON.stringify(id)), id.value);
        assert.equal(SriLankaNationalIdentityCard.tryParse("742192757V")?.equals(id), true);
        assert.equal(SriLankaNationalIdentityCard.parse(compact("742192757V")).equals(id), true);
        assert.equal(id.equals(null), false);
        assert.equal(id.equals(undefined), false);
        assert.equal(id.equals(id.value), false);
        assert.equal(id.equals({}), false);
    });

    for (const [value, expected] of WORKED) {
        test(`worked example ${JSON.stringify(value)}`, () => {
            assert.deepEqual(validate(value), expected);
            assert.equal(isValid(value), expected.valid);
            if (expected.valid) {
                assert.equal(SriLankaNationalIdentityCard.parse(value).value, compact(value));
            } else {
                assert.throws(() => SriLankaNationalIdentityCard.parse(value), { name: "IdentifierError", kind: expected.error });
                assert.equal(SriLankaNationalIdentityCard.tryParse(value), undefined);
            }
        });
    }

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            assert.equal(compact(once), once);
            assert.deepEqual(validate(once), validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."742192757V"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                assert.doesNotThrow(() => validate(chars.join("")));
                assert.doesNotThrow(() => compact(chars.join("")));
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ", "𝟘"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                assert.doesNotThrow(() => validate(chars.join("")));
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                assert.doesNotThrow(() => validate(c.repeat(n)));
            }
        }
        // A lone surrogate is a JavaScript string too.
        assert.doesNotThrow(() => validate("\ud800" + "742192757V"));
    });

    test("errors name the rule and never echo the input", () => {
        assert.deepEqual(validate("§42192757V"), { valid: false, error: "Characters" });
        assert.throws(() => SriLankaNationalIdentityCard.parse("§42192757V"), IdentifierError);
        try {
            SriLankaNationalIdentityCard.parse("§42192757V");
            assert.fail("expected an IdentifierError");
        } catch (error) {
            assert.ok(error instanceof IdentifierError);
            assert.equal(error.kind, "Characters");
            assert.equal(error.message, ERROR_MESSAGES.Characters);
            assert.equal(error.message.includes("§"), false);
        }
        assert.equal(SriLankaNationalIdentityCard.tryParse("§42192757V"), undefined);
        assert.equal(ERROR_MESSAGES.Checksum, "the check digit or check letter does not match");
        assert.equal(Object.isFrozen(ERROR_MESSAGES), true);
    });

    test("a value that is not a string is a programming error", () => {
        // @ts-expect-error: a number is not a string.
        assert.throws(() => validate(42), { name: "TypeError", message: /^validate:/ });
        // @ts-expect-error: a number is not a string.
        assert.throws(() => isValid(42), { name: "TypeError", message: /^isValid:/ });
        // @ts-expect-error: null is not a string.
        assert.throws(() => compact(null), { name: "TypeError", message: /^compact:/ });
        // @ts-expect-error: undefined is not a string.
        assert.throws(() => SriLankaNationalIdentityCard.parse(undefined), { name: "TypeError", message: /^SriLankaNationalIdentityCard\.parse:/ });
        // @ts-expect-error: undefined is not a string.
        assert.throws(() => SriLankaNationalIdentityCard.tryParse(undefined), { name: "TypeError", message: /^SriLankaNationalIdentityCard\.tryParse:/ });
    });

    test("the constructor is private", () => {
        // @ts-expect-error: the constructor is private.
        assert.throws(() => new SriLankaNationalIdentityCard(Symbol("SriLankaNationalIdentityCard"), "742192757V"), TypeError);
    });
});

describe("@publicprojects/sri-lanka-national-identity-card-with-javascript: scheme-specific cases", () => {
    test("accepts both forms", () => {
        // The twelve-digit form issued since 2016.
        assert.deepEqual(validate("197419202757"), { valid: true });
        // Day 399 falls between the male and female ranges.
        assert.deepEqual(validate("743992757V"), { valid: false, error: "Date" });
        // The old form must end in V or X.
        assert.deepEqual(validate("742192757Q"), { valid: false, error: "Structure" });
    });

    test("covers worked cases", () => {
        assert.deepEqual(validate("742192757"), { valid: false, error: "Length" });
    });
});
