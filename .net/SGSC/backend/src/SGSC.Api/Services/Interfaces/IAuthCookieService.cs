namespace SGSC.Api.Services.Interfaces;

public interface IAuthCookieService
{
    void SetAuthCookies(HttpContext httpContext, string accessToken, string? refreshToken);
    void ClearAuthCookies(HttpContext httpContext);
    string? GetAccessToken(HttpRequest request);
    string? GetRefreshToken(HttpRequest request);
}
