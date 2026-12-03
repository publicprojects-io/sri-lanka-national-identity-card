// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class SriLankaNationalIdentityCardReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "742192757V";
        if (SriLankaNationalIdentityCard.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(SriLankaNationalIdentityCard.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(SriLankaNationalIdentityCardError error) => error switch
        {
                SriLankaNationalIdentityCardError.Characters => "This number contains characters that are not allowed.",
                SriLankaNationalIdentityCardError.Length => "This number has the wrong number of characters.",
                SriLankaNationalIdentityCardError.Checksum => "This number looks mistyped: its check digit does not match.",
                SriLankaNationalIdentityCardError.Date => "The date of birth in this number is not a real date.",
                SriLankaNationalIdentityCardError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = SriLankaNationalIdentityCard.Validate("\u00a742192757V");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(SriLankaNationalIdentityCard id) => $"stored {id.Value.Length} characters";

        var id = SriLankaNationalIdentityCard.Parse("742192757V");
        Assert.Equal("742192757V", id.Value);
        Assert.Equal("stored 10 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("742192757V", SriLankaNationalIdentityCard.Compact("742192757V"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["742192757V", "\u00a742192757V", ""];
        var accepted = inputs.Where(SriLankaNationalIdentityCard.IsValid).ToArray();
        Assert.Equal(new[] { "742192757V" }, accepted);

        var problems = inputs.Select(SriLankaNationalIdentityCard.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<SriLankaNationalIdentityCardException>(() => SriLankaNationalIdentityCard.Parse("\u00a742192757V"));
        Assert.Equal(SriLankaNationalIdentityCardError.Characters, thrown.Error);
        Assert.False(SriLankaNationalIdentityCard.TryParse("\u00a742192757V", out _));
    }
}
