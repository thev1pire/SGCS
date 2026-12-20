using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using SGSC.Api.Controllers;
using SGSC.Api.Data;
using SGSC.Api.DTOs.Common;
using SGSC.Api.Models;
using SGSC.Api.Models.Enums;
using SGSC.Api.Services;

namespace SGSC.Tests;

public class SgscBackendTests
{
    [Fact]
    public void HealthController_GetHealth_ReturnsHealthyPayload()
    {
        // Arrange
        var controller = new HealthController();

        // Act
        var actionResult = controller.GetHealth();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var payload = Assert.IsType<HealthResponseDto>(okResult.Value);
        Assert.Equal("Healthy", payload.Status);
        Assert.Equal("SGSC.Api", payload.Service);
        Assert.True(payload.Timestamp <= DateTime.UtcNow.AddSeconds(5));
    }

    [Fact]
    public void CinemaDbContext_ModelMetadata_ConfiguresRequiredUniqueIndexes()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<CinemaDbContext>()
            .UseInMemoryDatabase(databaseName: $"SGSC_Metadata_{Guid.NewGuid()}")
            .Options;

        using var context = new CinemaDbContext(options);

        // Act
        var siegeEntity = context.Model.FindEntityType(typeof(Siege));
        var avisEntity = context.Model.FindEntityType(typeof(Avis));
        var utilisateurEntity = context.Model.FindEntityType(typeof(Utilisateur));

        // Assert
        Assert.NotNull(siegeEntity);
        Assert.Contains(siegeEntity.GetIndexes(), idx =>
            idx.IsUnique &&
            idx.Properties.Select(p => p.Name).SequenceEqual(["SalleId", "Rangee", "Numero"]));

        Assert.NotNull(avisEntity);
        Assert.Contains(avisEntity.GetIndexes(), idx =>
            idx.IsUnique &&
            idx.Properties.Select(p => p.Name).SequenceEqual(["UtilisateurId", "FilmId"]));

        Assert.NotNull(utilisateurEntity);
        Assert.Contains(utilisateurEntity.GetIndexes(), idx =>
            idx.IsUnique &&
            idx.Properties.Select(p => p.Name).SequenceEqual(["Email"]));
    }

    [Fact]
    public async Task CinemaDbContext_InMemory_CanPersistCoreCinemaEntities()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        var options = new DbContextOptionsBuilder<CinemaDbContext>()
            .UseInMemoryDatabase(databaseName: $"SGSC_Persist_{Guid.NewGuid()}")
            .Options;

        await using var context = new CinemaDbContext(options);

        var genre = new Genre { Nom = "Science-Fiction" };
        var film = new Film
        {
            Titre = "Dune : Deuxième Partie",
            Synopsis = "Paul Atreides s'unit à Chani et aux Fremen.",
            DureeMinutes = 166,
            DateSortie = new DateTime(2024, 2, 28, 0, 0, 0, DateTimeKind.Utc),
            Realisateur = "Denis Villeneuve",
            ClassificationAge = "+12",
            Statut = StatutFilm.Affiche
        };
        film.Genres.Add(genre);

        var salle = new Salle
        {
            Nom = "Salle 1 - IMAX",
            Capacite = 150,
            NombreRangees = 10,
            SiegesParRangee = 15,
            TypeProjection = TypeProjection.IMAX
        };

        context.Films.Add(film);
        context.Salles.Add(salle);
        await context.SaveChangesAsync(ct);

        // Act
        var savedFilm = await context.Films
            .Include(f => f.Genres)
            .SingleAsync(f => f.Titre == "Dune : Deuxième Partie", ct);

        // Assert
        Assert.Single(savedFilm.Genres);
        Assert.Equal("Science-Fiction", savedFilm.Genres.First().Nom);
    }

    [Fact]
    public void JwtTokenService_GenerateAccessToken_ProducesNonEmptyJwt()
    {
        // Arrange
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Key"] = "SGSC_Cinema_UnitTest_Signing_Key_AtLeast32Bytes_2026!",
                ["Jwt:Issuer"] = "SGSC.Api",
                ["Jwt:Audience"] = "SGSC.Client",
                ["Jwt:ExpiryMinutes"] = "60"
            })
            .Build();

        var service = new JwtTokenService(config);
        var user = new Utilisateur
        {
            Id = 1,
            Nom = "Alami",
            Prenom = "Sara",
            Email = "sara.alami@sgsc.ma",
            Role = RoleUtilisateur.Admin
        };

        // Act
        var token = service.GenerateAccessToken(user);

        // Assert
        Assert.False(string.IsNullOrWhiteSpace(token));
        Assert.Equal(3, token.Split('.').Length);
    }

    [Fact]
    public async Task HealthEndpoint_HttpIntegration_Returns200AndCorsHeaderForFrontend()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/health");
        request.Headers.Add("Origin", "http://localhost:5173");

        // Act
        using var response = await client.SendAsync(request, ct);

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(response.Headers.TryGetValues("Access-Control-Allow-Origin", out var origins));
        Assert.Contains("http://localhost:5173", origins);

        var body = await response.Content.ReadFromJsonAsync<HealthResponseDto>(cancellationToken: ct);
        Assert.NotNull(body);
        Assert.Equal("Healthy", body.Status);
        Assert.Equal("SGSC.Api", body.Service);
    }

    [Fact]
    public async Task SwaggerAndOpenApiEndpoints_InDevelopment_Return200()
    {
        // Arrange
        var ct = TestContext.Current.CancellationToken;
        await using var factory = new WebApplicationFactory<Program>();
        using var client = factory.CreateClient();

        // Act
        using var openApiResponse = await client.GetAsync("/openapi/v1.json", ct);
        using var swaggerUiResponse = await client.GetAsync("/swagger/index.html", ct);

        // Assert
        Assert.Equal(HttpStatusCode.OK, openApiResponse.StatusCode);
        Assert.Equal(HttpStatusCode.OK, swaggerUiResponse.StatusCode);

        var openApiJson = await openApiResponse.Content.ReadAsStringAsync(ct);
        Assert.Contains("/api/health", openApiJson);

        var swaggerHtml = await swaggerUiResponse.Content.ReadAsStringAsync(ct);
        Assert.Contains("SGSC", swaggerHtml);
    }
}
