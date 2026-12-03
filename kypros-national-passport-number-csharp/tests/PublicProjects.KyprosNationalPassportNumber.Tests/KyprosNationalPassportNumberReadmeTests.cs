// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class KyprosNationalPassportNumberReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "K12345678";
        if (KyprosNationalPassportNumber.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(KyprosNationalPassportNumber.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(KyprosNationalPassportNumberError error) => error switch
        {
                KyprosNationalPassportNumberError.Characters => "This number contains characters that are not allowed.",
                KyprosNationalPassportNumberError.Length => "This number has the wrong number of characters.",
                KyprosNationalPassportNumberError.Checksum => "This number looks mistyped: its check digit does not match.",
                KyprosNationalPassportNumberError.Date => "The date of birth in this number is not a real date.",
                KyprosNationalPassportNumberError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = KyprosNationalPassportNumber.Validate("\u00a712345678");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(KyprosNationalPassportNumber id) => $"stored {id.Value.Length} characters";

        var id = KyprosNationalPassportNumber.Parse("K12345678");
        Assert.Equal("K12345678", id.Value);
        Assert.Equal("stored 9 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("K12345678", KyprosNationalPassportNumber.Compact("K12345678"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["K12345678", "\u00a712345678", ""];
        var accepted = inputs.Where(KyprosNationalPassportNumber.IsValid).ToArray();
        Assert.Equal(new[] { "K12345678" }, accepted);

        var problems = inputs.Select(KyprosNationalPassportNumber.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<KyprosNationalPassportNumberException>(() => KyprosNationalPassportNumber.Parse("\u00a712345678"));
        Assert.Equal(KyprosNationalPassportNumberError.Characters, thrown.Error);
        Assert.False(KyprosNationalPassportNumber.TryParse("\u00a712345678", out _));
    }
}
