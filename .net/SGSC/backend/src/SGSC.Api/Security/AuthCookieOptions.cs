namespace SGSC.Api.Security;

public class AuthCookieOptions
{
    public const string SectionName = "AuthCookies";

    public string AccessTokenCookieName { get; set; } = "sgsc_access_token";

    public string RefreshTokenCookieName { get; set; } = "sgsc_refresh_token";

    public int RefreshTokenExpiryDays { get; set; } = 7;

    public SameSiteMode SameSite { get; set; } = SameSiteMode.Lax;

    public bool? Secure { get; set; }
}
