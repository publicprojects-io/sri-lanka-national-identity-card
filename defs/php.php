// ==== sri-lanka-national-identity-card
private static function validateCompact(string $s): ?ErrorKind
{
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    $n = strlen($s);
    if ($n === 10 && self::isDigits(substr($s, 0, 9)) && ($s[9] === 'V' || $s[9] === 'X')) {
        $day = self::field(substr($s, 2, 3));
    } elseif ($n === 12 && self::isDigits($s)) {
        $day = self::field(substr($s, 4, 3));
    } elseif ($n === 10 || $n === 12) {
        return ErrorKind::Structure;
    } else {
        return ErrorKind::Length;
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    return ($day >= 1 && $day <= 366) || ($day >= 501 && $day <= 866) ? null : ErrorKind::Date;
}
// TESTS
public function testAcceptsBothForms(): void
{
    // The twelve-digit form issued since 2016.
    $this->expect('197419202757', null);
    // Day 399 falls between the male and female ranges.
    $this->expect('743992757V', ErrorKind::Date);
    // The old form must end in V or X.
    $this->expect('742192757Q', ErrorKind::Structure);
}

public function testCoversWorkedCases(): void
{
    $this->expect('742192757', ErrorKind::Length);
}
