// ==== sri-lanka-national-identity-card
private static E? ValidateCompact(string s)
{
    // Only digits and upper-case letters may appear (the old form ends in V or X).
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // Pick out the three-digit day-of-year field according to the form:
    // old form (10): YY at 0-1, day at 2-4, then serial, check digit and V/X at position 9;
    // new form (12): YYYY at 0-3, day at 4-6. A right length with the wrong shape is Structure;
    // any other length is Length.
    int day;
    if (s.Length == 10 && IsDigits(s[..9]) && s[9] is 'V' or 'X')
    {
        day = Field(s[2..5]);
    }
    else if (s.Length == 12 && IsDigits(s))
    {
        day = Field(s[4..7]);
    }
    else if (s.Length is 10 or 12)
    {
        return E.Structure;
    }
    else
    {
        return E.Length;
    }
    // The day is 1-366 for a man or 501-866 for a woman (500 added); anything else is a Date
    // error. No check digit is applied because none is published.
    return day is (>= 1 and <= 366) or (>= 501 and <= 866) ? null : E.Date;
}
// TESTS
/// <summary>Accepts both forms.</summary>
[Fact]
public void AcceptsBothForms()
{
    // The twelve-digit form issued since 2016.
    Assert.Null(Id.Validate("197419202757"));
    // Day 399 falls between the male and female ranges.
    Assert.Equal(E.Date, Id.Validate("743992757V"));
    // The old form must end in V or X.
    Assert.Equal(E.Structure, Id.Validate("742192757Q"));
}

/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("742192757"));
}
