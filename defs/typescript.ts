// ==== sri-lanka-national-identity-card
function validateCompact(s: string): ErrorKind | null {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!isUpperAlnum(s)) return "Characters";
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    let day: number;
    if (s.length === 10 && isDigits(s.slice(0, 9)) && (s[9] === "V" || s[9] === "X")) {
        day = field(s.slice(2, 5));
    } else if (s.length === 12 && isDigits(s)) {
        day = field(s.slice(4, 7));
    } else if (s.length === 10 || s.length === 12) {
        return "Structure";
    } else {
        return "Length";
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    return (day >= 1 && day <= 366) || (day >= 501 && day <= 866) ? null : "Date";
}
// TESTS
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
