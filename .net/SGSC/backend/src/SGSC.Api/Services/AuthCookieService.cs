using Microsoft.Extensions.Options;
using SGSC.Api.Security;
using SGSC.Api.Services.Interfaces;

namespace SGSC.Api.Services;

public class AuthCookieService : IAuthCookieService
{
    private const string RefreshCookiePath = "/api/auth";

    private readonly AuthCookieOptions _options;
    private readonly IConfiguration _configuration;
    private readonly IHostEnvironment _environment;

    public AuthCookieService(
        IOptions<AuthCookieOptions> options,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        _options = options.Value;
        _configuration = configuration;
        _environment = environment;
    }

    public void SetAuthCookies(HttpContext httpContext, string accessToken, string? refreshToken)
    {
        ArgumentNullException.ThrowIfNull(httpContext);
        ArgumentException.ThrowIfNullOrWhiteSpace(accessToken);

        var secure = ResolveSecure(httpContext);
        var accessExpiryMinutes = _configuration.GetValue<int?>("Jwt:ExpiryMinutes") ?? 60;

        httpContext.Response.Cookies.Append(
            _options.AccessTokenCookieName,
            accessToken,
            new CookieOptions
            {
                HttpOnly = true,
                IsEssential = true,
                Secure = secure,
                SameSite = _options.SameSite,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddMinutes(accessExpiryMinutes)
            });

        if (!string.IsNullOrWhiteSpace(refreshToken))
        {
            httpContext.Response.Cookies.Append(
                _options.RefreshTokenCookieName,
                refreshToken,
                new CookieOptions
                {
                    HttpOnly = true,
                    IsEssential = true,
                    Secure = secure,
                    SameSite = _options.SameSite,
                    Path = RefreshCookiePath,
                    Expires = DateTimeOffset.UtcNow.AddDays(_options.RefreshTokenExpiryDays)
                });
        }
    }

    public void ClearAuthCookies(HttpContext httpContext)
    {
        ArgumentNullException.ThrowIfNull(httpContext);

        var secure = ResolveSecure(httpContext);

        httpContext.Response.Cookies.Delete(
            _options.AccessTokenCookieName,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = secure,
                SameSite = _options.SameSite,
                Path = "/"
            });

        httpContext.Response.Cookies.Delete(
            _options.RefreshTokenCookieName,
            new CookieOptions
            {
                HttpOnly = true,
                Secure = secure,
                SameSite = _options.SameSite,
                Path = RefreshCookiePath
            });
    }

    public string? GetAccessToken(HttpRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return request.Cookies.TryGetValue(_options.AccessTokenCookieName, out var token) ? token : null;
    }

    public string? GetRefreshToken(HttpRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return request.Cookies.TryGetValue(_options.RefreshTokenCookieName, out var token) ? token : null;
    }

    private bool ResolveSecure(HttpContext httpContext)
        => _options.Secure ?? (httpContext.Request.IsHttps || !_environment.IsDevelopment());
}
