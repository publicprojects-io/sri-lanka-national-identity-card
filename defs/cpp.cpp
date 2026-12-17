// ==== sri-lanka-national-identity-card
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!is_upper_alnum(s)) {
        return error_kind::characters;
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    long long day = 0;
    if (s.size() == 10 && is_digits(s.substr(0, 9)) && (s[9] == 'V' || s[9] == 'X')) {
        day = field(s.substr(2, 3));
    } else if (s.size() == 12 && is_digits(s)) {
        day = field(s.substr(4, 3));
    } else if (s.size() == 10 || s.size() == 12) {
        return error_kind::structure;
    } else {
        return error_kind::length;
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    if ((day >= 1 && day <= 366) || (day >= 501 && day <= 866)) {
        return std::nullopt;
    }
    return error_kind::date;
}
// TESTS
void test_accepts_both_forms() {
    // The twelve-digit form issued since 2016.
    expect("197419202757", std::nullopt);
    // Day 399 falls between the male and female ranges.
    expect("743992757V", error_kind::date);
    // The old form must end in V or X.
    expect("742192757Q", error_kind::structure);
}

void test_covers_worked_cases() {
    expect("742192757", error_kind::length);
}
