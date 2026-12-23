using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc.Testing;
using SGSC.Api.DTOs.Auth;
using SGSC.Api.DTOs.Common;
using SGSC.Api.DTOs.Utilisateurs;
using SGSC.Api.Models.Enums;

namespace SGSC.Tests;

public class SgscAuthCookieTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    private static HttpClient CreateCookieClient(WebApplicationFactory<Program> factory)
        => factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            HandleCookies = true
        });

    [Fact]
    public async Task Login_SetsHttpOnlyAccessAndRefreshCookies()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = "client@example.com", MotDePasse = "Client@1234" },
            ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Set-Cookie", out var setCookies));

        var cookies = setCookies.ToList();
        var accessCookie = cookies.Single(c => c.StartsWith("sgsc_access_token=", StringComparison.Ordinal));
        var refreshCookie = cookies.Single(c => c.StartsWith("sgsc_refresh_token=", StringComparison.Ordinal));

        Assert.Contains("httponly", accessCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("path=/;", accessCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", accessCookie, StringComparison.OrdinalIgnoreCase);

        Assert.Contains("httponly", refreshCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("path=/api/auth", refreshCookie, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("samesite=lax", refreshCookie, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Register_SetsHttpOnlyCookies_AndAuthenticatesMeWithoutBearerHeader()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var email = $"cookie.{Guid.NewGuid():N}@example.com";
        var registerRes = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequestDto
        {
            Nom = "Cookie",
            Prenom = "User",
            Email = email,
            Telephone = "+212 6 22 33 44 55",
            MotDePasse = "Password@1234",
            ConfirmationMotDePasse = "Password@1234",
            Role = RoleUtilisateur.Client
        }, ct);

        Assert.Equal(HttpStatusCode.Created, registerRes.StatusCode);
        Assert.Null(client.DefaultRequestHeaders.Authorization);

        var meRes = await client.GetAsync("/api/auth/me", ct);
        Assert.Equal(HttpStatusCode.OK, meRes.StatusCode);

        var user = await meRes.Content.ReadFromJsonAsync<UtilisateurDto>(JsonOptions, ct);
        Assert.NotNull(user);
        Assert.Equal(email, user.Email);
        Assert.Equal(RoleUtilisateur.Client, user.Role);
    }

    [Theory]
    [InlineData("client@example.com", "Client@1234", HttpStatusCode.OK, HttpStatusCode.Forbidden, HttpStatusCode.Forbidden)]
    [InlineData("guichet@example.com", "Caissier@1234", HttpStatusCode.Forbidden, HttpStatusCode.OK, HttpStatusCode.Forbidden)]
    [InlineData("admin@example.com", "Admin@1234", HttpStatusCode.Forbidden, HttpStatusCode.Forbidden, HttpStatusCode.OK)]
    public async Task CookieOnlyAuth_EnforcesStrictExclusiveRbacMatrix(
        string email,
        string password,
        HttpStatusCode expectedClient,
        HttpStatusCode expectedCaissier,
        HttpStatusCode expectedAdmin)
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var loginRes = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = email, MotDePasse = password },
            ct);
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);
        Assert.Null(client.DefaultRequestHeaders.Authorization);

        Assert.Equal(expectedClient, (await client.GetAsync("/api/access/client", ct)).StatusCode);
        Assert.Equal(expectedCaissier, (await client.GetAsync("/api/access/caissier", ct)).StatusCode);
        Assert.Equal(expectedAdmin, (await client.GetAsync("/api/access/admin", ct)).StatusCode);
    }

    [Fact]
    public async Task Refresh_UsingOnlyCookieWithEmptyBody_RotatesCookies()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var loginRes = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = "client@example.com", MotDePasse = "Client@1234" },
            ct);
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        var refreshRes = await client.PostAsync("/api/auth/refresh", content: null, ct);
        Assert.Equal(HttpStatusCode.OK, refreshRes.StatusCode);
        Assert.True(refreshRes.Headers.TryGetValues("Set-Cookie", out var setCookies));
        Assert.Contains(setCookies, c => c.StartsWith("sgsc_access_token=", StringComparison.Ordinal));
        Assert.Contains(setCookies, c => c.StartsWith("sgsc_refresh_token=", StringComparison.Ordinal));

        var meRes = await client.GetAsync("/api/auth/me", ct);
        Assert.Equal(HttpStatusCode.OK, meRes.StatusCode);
    }

    [Fact]
    public async Task Refresh_WithoutBodyOrCookie_Returns401()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var response = await client.PostAsync("/api/auth/refresh", content: null, ct);
        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);

        var error = await response.Content.ReadFromJsonAsync<ApiErrorResponseDto>(JsonOptions, ct);
        Assert.NotNull(error);
        Assert.Equal(401, error.StatusCode);
    }

    [Fact]
    public async Task Logout_ClearsCookies_AndSubsequentProtectedCallReturns401()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = CreateCookieClient(factory);

        var loginRes = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = "client@example.com", MotDePasse = "Client@1234" },
            ct);
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        var logoutRes = await client.PostAsync("/api/auth/logout", content: null, ct);
        Assert.Equal(HttpStatusCode.NoContent, logoutRes.StatusCode);
        Assert.True(logoutRes.Headers.TryGetValues("Set-Cookie", out var clearedCookies));

        var clearedList = clearedCookies.ToList();
        Assert.Contains(clearedList, c => c.StartsWith("sgsc_access_token=;", StringComparison.Ordinal));
        Assert.Contains(clearedList, c => c.StartsWith("sgsc_refresh_token=;", StringComparison.Ordinal));

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/auth/me", ct)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await client.PostAsync("/api/auth/refresh", content: null, ct)).StatusCode);
    }
}
