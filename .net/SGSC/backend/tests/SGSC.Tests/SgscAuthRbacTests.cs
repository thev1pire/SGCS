using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc.Testing;
using SGSC.Api.DTOs.Auth;
using SGSC.Api.DTOs.Common;
using SGSC.Api.DTOs.Utilisateurs;
using SGSC.Api.Models.Enums;

namespace SGSC.Tests;

public class SgscAuthRbacTests
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    [Theory]
    [InlineData("client@example.com", "Client@1234", RoleUtilisateur.Client)]
    [InlineData("guichet@example.com", "Caissier@1234", RoleUtilisateur.Caissier)]
    [InlineData("admin@example.com", "Admin@1234", RoleUtilisateur.Admin)]
    public async Task Login_WithValidSeededCredentials_ReturnsJwtAndUserWithStringRole(
        string email,
        string password,
        RoleUtilisateur expectedRole)
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = email, MotDePasse = password },
            ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var rawJson = await response.Content.ReadAsStringAsync(ct);
        Assert.Contains($"\"role\":\"{expectedRole}\"", rawJson);

        var payload = JsonSerializer.Deserialize<AuthResponseDto>(rawJson, JsonOptions);
        Assert.NotNull(payload);
        Assert.False(string.IsNullOrWhiteSpace(payload.Token));
        Assert.False(string.IsNullOrWhiteSpace(payload.RefreshToken));
        Assert.Equal(expectedRole, payload.Utilisateur.Role);
        Assert.Equal(email, payload.Utilisateur.Email);
    }

    [Fact]
    public async Task Login_WithInvalidPassword_Returns401JsonError()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = "client@example.com", MotDePasse = "WrongPassword!" },
            ct);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<ApiErrorResponseDto>(JsonOptions, ct);
        Assert.NotNull(error);
        Assert.Equal(401, error.StatusCode);
    }

    [Fact]
    public async Task Register_CreatesClientAccount_AndRejectsDuplicateEmailWith409()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var request = new RegisterRequestDto
        {
            Nom = "Bennani",
            Prenom = "Sara",
            Email = "sara.test@example.com",
            Telephone = "+212 6 11 22 33 44",
            MotDePasse = "Password@1234",
            ConfirmationMotDePasse = "Password@1234"
        };

        var created = await client.PostAsJsonAsync("/api/auth/register", request, ct);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);

        var auth = await created.Content.ReadFromJsonAsync<AuthResponseDto>(JsonOptions, ct);
        Assert.NotNull(auth);
        Assert.Equal(RoleUtilisateur.Client, auth.Utilisateur.Role);

        var duplicate = await client.PostAsJsonAsync("/api/auth/register", request, ct);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
    }

    [Fact]
    public async Task Me_WithoutToken_Returns401Json_AndWithToken_ReturnsCurrentUser()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var unauthResponse = await client.GetAsync("/api/auth/me", ct);
        Assert.Equal(HttpStatusCode.Unauthorized, unauthResponse.StatusCode);
        var error = await unauthResponse.Content.ReadFromJsonAsync<ApiErrorResponseDto>(JsonOptions, ct);
        Assert.NotNull(error);
        Assert.Equal(401, error.StatusCode);

        var login = await LoginAsync(client, "client@example.com", "Client@1234", ct);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.Token);

        var meResponse = await client.GetAsync("/api/auth/me", ct);
        Assert.Equal(HttpStatusCode.OK, meResponse.StatusCode);
        var user = await meResponse.Content.ReadFromJsonAsync<UtilisateurDto>(JsonOptions, ct);
        Assert.NotNull(user);
        Assert.Equal("client@example.com", user.Email);
        Assert.Equal(RoleUtilisateur.Client, user.Role);
    }

    [Fact]
    public async Task ProfileAndPasswordUpdate_SucceedAndAllowLoginWithNewPassword()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        // Register isolated test user so seeded accounts are unchanged
        var regResponse = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequestDto
        {
            Nom = "Initial",
            Prenom = "User",
            Email = "profile.update@example.com",
            Telephone = "0600000001",
            MotDePasse = "Initial@1234",
            ConfirmationMotDePasse = "Initial@1234"
        }, ct);
        var auth = await regResponse.Content.ReadFromJsonAsync<AuthResponseDto>(JsonOptions, ct);
        Assert.NotNull(auth);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.Token);

        var profileRes = await client.PutAsJsonAsync("/api/auth/profile", new UpdateProfileRequestDto
        {
            Nom = "Updated",
            Prenom = "Spectateur",
            Telephone = "0600000002"
        }, ct);
        Assert.Equal(HttpStatusCode.OK, profileRes.StatusCode);
        var updatedUser = await profileRes.Content.ReadFromJsonAsync<UtilisateurDto>(JsonOptions, ct);
        Assert.NotNull(updatedUser);
        Assert.Equal("Updated", updatedUser.Nom);
        Assert.Equal("Spectateur", updatedUser.Prenom);

        var pwdRes = await client.PutAsJsonAsync("/api/auth/password", new ChangePasswordRequestDto
        {
            AncienMotDePasse = "Initial@1234",
            NouveauMotDePasse = "NewStrong@1234",
            ConfirmationMotDePasse = "NewStrong@1234"
        }, ct);
        Assert.Equal(HttpStatusCode.NoContent, pwdRes.StatusCode);

        client.DefaultRequestHeaders.Authorization = null;
        var oldLogin = await client.PostAsJsonAsync("/api/auth/login", new LoginRequestDto
        {
            Email = "profile.update@example.com",
            MotDePasse = "Initial@1234"
        }, ct);
        Assert.Equal(HttpStatusCode.Unauthorized, oldLogin.StatusCode);

        var newLogin = await LoginAsync(client, "profile.update@example.com", "NewStrong@1234", ct);
        Assert.Equal("profile.update@example.com", newLogin.Utilisateur.Email);
    }

    [Fact]
    public async Task RefreshToken_RotatesToken_AndLogoutRevokesRefreshTokens()
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var login = await LoginAsync(client, "client@example.com", "Client@1234", ct);
        Assert.NotNull(login.RefreshToken);

        var refreshRes = await client.PostAsJsonAsync(
            "/api/auth/refresh",
            new RefreshTokenRequestDto { RefreshToken = login.RefreshToken },
            ct);
        Assert.Equal(HttpStatusCode.OK, refreshRes.StatusCode);
        var refreshed = await refreshRes.Content.ReadFromJsonAsync<AuthResponseDto>(JsonOptions, ct);
        Assert.NotNull(refreshed);
        Assert.NotEqual(login.RefreshToken, refreshed.RefreshToken);

        // Old token was consumed and cannot be reused
        var reuseOld = await client.PostAsJsonAsync(
            "/api/auth/refresh",
            new RefreshTokenRequestDto { RefreshToken = login.RefreshToken },
            ct);
        Assert.Equal(HttpStatusCode.Unauthorized, reuseOld.StatusCode);

        // Logout revokes current refresh token
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", refreshed.Token);
        var logoutRes = await client.PostAsync("/api/auth/logout", content: null, ct);
        Assert.Equal(HttpStatusCode.NoContent, logoutRes.StatusCode);

        var afterLogout = await client.PostAsJsonAsync(
            "/api/auth/refresh",
            new RefreshTokenRequestDto { RefreshToken = refreshed.RefreshToken! },
            ct);
        Assert.Equal(HttpStatusCode.Unauthorized, afterLogout.StatusCode);
    }

    [Theory]
    [InlineData(null, null, "/api/access/client", HttpStatusCode.Unauthorized)]
    [InlineData(null, null, "/api/access/caissier", HttpStatusCode.Unauthorized)]
    [InlineData(null, null, "/api/access/admin", HttpStatusCode.Unauthorized)]
    [InlineData("client@example.com", "Client@1234", "/api/access/client", HttpStatusCode.OK)]
    [InlineData("client@example.com", "Client@1234", "/api/access/caissier", HttpStatusCode.Forbidden)]
    [InlineData("client@example.com", "Client@1234", "/api/access/admin", HttpStatusCode.Forbidden)]
    [InlineData("guichet@example.com", "Caissier@1234", "/api/access/client", HttpStatusCode.Forbidden)]
    [InlineData("guichet@example.com", "Caissier@1234", "/api/access/caissier", HttpStatusCode.OK)]
    [InlineData("guichet@example.com", "Caissier@1234", "/api/access/admin", HttpStatusCode.Forbidden)]
    [InlineData("admin@example.com", "Admin@1234", "/api/access/client", HttpStatusCode.Forbidden)]
    [InlineData("admin@example.com", "Admin@1234", "/api/access/caissier", HttpStatusCode.Forbidden)]
    [InlineData("admin@example.com", "Admin@1234", "/api/access/admin", HttpStatusCode.OK)]
    public async Task AccessEndpoints_EnforceFullRbacMatrix(
        string? email,
        string? password,
        string route,
        HttpStatusCode expectedStatus)
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        if (email is not null && password is not null)
        {
            var login = await LoginAsync(client, email, password, ct);
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.Token);
        }

        var response = await client.GetAsync(route, ct);
        Assert.Equal(expectedStatus, response.StatusCode);

        if (expectedStatus == HttpStatusCode.OK)
        {
            var payload = await response.Content.ReadFromJsonAsync<SpaceAccessResponseDto>(JsonOptions, ct);
            Assert.NotNull(payload);
            Assert.True(payload.Authorized);
        }
        else if (expectedStatus is HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden)
        {
            var error = await response.Content.ReadFromJsonAsync<ApiErrorResponseDto>(JsonOptions, ct);
            Assert.NotNull(error);
            Assert.Equal((int)expectedStatus, error.StatusCode);
        }
    }

    [Theory]
    [InlineData("client@example.com", "Client@1234", true, false, false, "/")]
    [InlineData("guichet@example.com", "Caissier@1234", false, true, false, "/caissier/guichet")]
    [InlineData("admin@example.com", "Admin@1234", false, false, true, "/admin")]
    public async Task PermissionsEndpoint_ReturnsExpectedFlagsAndRedirect(
        string email,
        string password,
        bool canWebSite,
        bool canCaisse,
        bool canAdmin,
        string expectedRedirect)
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var login = await LoginAsync(client, email, password, ct);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", login.Token);

        var response = await client.GetAsync("/api/auth/permissions", ct);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var permissions = await response.Content.ReadFromJsonAsync<UserPermissionsDto>(JsonOptions, ct);
        Assert.NotNull(permissions);
        Assert.Equal(canWebSite, permissions.CanAccessWebSite);
        Assert.Equal(canCaisse, permissions.CanAccessEspaceCaisse);
        Assert.Equal(canAdmin, permissions.CanAccessAdminDashboard);
        Assert.Equal(expectedRedirect, permissions.DefaultRedirectPath);
    }

    [Theory]
    [InlineData(RoleUtilisateur.Client, HttpStatusCode.OK, HttpStatusCode.Forbidden, HttpStatusCode.Forbidden)]
    [InlineData(RoleUtilisateur.Caissier, HttpStatusCode.Forbidden, HttpStatusCode.OK, HttpStatusCode.Forbidden)]
    [InlineData(RoleUtilisateur.Admin, HttpStatusCode.Forbidden, HttpStatusCode.Forbidden, HttpStatusCode.OK)]
    public async Task Register_WithSelectedRole_EnforcesExclusiveSpaceAccess(
        RoleUtilisateur role,
        HttpStatusCode expectedClient,
        HttpStatusCode expectedCaissier,
        HttpStatusCode expectedAdmin)
    {
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        var uniqueEmail = $"role.{role.ToString().ToLowerInvariant()}.{Guid.NewGuid():N}@example.com";
        var registerRes = await client.PostAsJsonAsync("/api/auth/register", new RegisterRequestDto
        {
            Nom = "RoleTest",
            Prenom = role.ToString(),
            Email = uniqueEmail,
            Telephone = "+212 6 00 00 00 99",
            MotDePasse = "Password@1234",
            ConfirmationMotDePasse = "Password@1234",
            Role = role
        }, ct);

        Assert.Equal(HttpStatusCode.Created, registerRes.StatusCode);

        var auth = await registerRes.Content.ReadFromJsonAsync<AuthResponseDto>(JsonOptions, ct);
        Assert.NotNull(auth);
        Assert.Equal(role, auth.Utilisateur.Role);

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.Token);

        Assert.Equal(expectedClient, (await client.GetAsync("/api/access/client", ct)).StatusCode);
        Assert.Equal(expectedCaissier, (await client.GetAsync("/api/access/caissier", ct)).StatusCode);
        Assert.Equal(expectedAdmin, (await client.GetAsync("/api/access/admin", ct)).StatusCode);
    }

    private static async Task<AuthResponseDto> LoginAsync(
        HttpClient client,
        string email,
        string password,
        CancellationToken ct)
    {
        var response = await client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginRequestDto { Email = email, MotDePasse = password },
            ct);
        response.EnsureSuccessStatusCode();

        var payload = await response.Content.ReadFromJsonAsync<AuthResponseDto>(JsonOptions, ct);
        Assert.NotNull(payload);
        return payload;
    }
}
