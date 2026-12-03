// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { compact, IdentifierError, isValid, validate, SriLankaNationalIdentityCard } from "../src/index.js";

/** @typedef {import("../src/index.js").ErrorKind} ErrorKind */

describe("README", () => {
    test("README: Quick start", () => {
        // A well-formed value passes.
        assert.deepEqual(validate("742192757V"), { valid: true });
        assert.equal(isValid("742192757V"), true);

        // A malformed value fails with the rule it broke.
        assert.deepEqual(validate("§42192757V"), { valid: false, error: "Characters" });
    });
    test("README: 1. Validate what the user typed", () => {
        const typed = "742192757V";
        const result = validate(typed);
        if (result.valid) {
            // Accept the value.
        }
        assert.equal(result.valid, true);
    });
    test("README: 2. Tell the user what is wrong", () => {
        /**
         * @param {ErrorKind} error
         * @returns {string}
         */
        function message(error) {
            switch (error) {
                case "Characters":
                    return "This number contains characters that are not allowed.";
                case "Length":
                    return "This number has the wrong number of characters.";
                case "Checksum":
                    return "This number looks mistyped: its check digit does not match.";
                case "Date":
                    return "The date of birth in this number is not a real date.";
                case "Structure":
                    return "This number does not follow the issuing rules.";
            }
        }

        const result = validate("§42192757V");
        assert.equal(result.valid ? "" : message(result.error), "This number contains characters that are not allowed.");
    });
    test("README: 3. Keep the validated value", () => {
        /**
         * @param {SriLankaNationalIdentityCard} id
         * @returns {string}
         */
        function record(id) {
            return `stored ${id.value.length} characters`;
        }

        const id = SriLankaNationalIdentityCard.parse("742192757V");
        assert.equal(id.value, "742192757V");
        assert.equal(record(id), "stored 10 characters");
    });
    test("README: 4. Normalize before storing", () => {
        assert.equal(compact("742192757V"), "742192757V");
    });
    test("README: 5. Check many values at once", () => {
        const inputs = ["742192757V", "§42192757V", ""];
        const accepted = inputs.filter((value) => isValid(value));
        assert.deepEqual(accepted, ["742192757V"]);

        const problems = inputs
            .map((value) => validate(value))
            .filter((result) => !result.valid);
        assert.equal(problems.length, 2);
    });
    test("README: 6. Catch an invalid value", () => {
        try {
            SriLankaNationalIdentityCard.parse("§42192757V");
            assert.fail("expected an IdentifierError");
        } catch (error) {
            assert.ok(error instanceof IdentifierError);
            assert.equal(error.kind, "Characters");
        }
        assert.equal(SriLankaNationalIdentityCard.tryParse("§42192757V"), undefined);
    });
});
