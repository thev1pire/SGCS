using System.Net;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging.Abstractions;
using SGSC.Api.Exceptions;
using SGSC.Api.Middlewares;
using SGSC.Api.Models;
using SGSC.Api.Models.Enums;
using SGSC.Api.Services;

namespace SGSC.Tests;

public class SgscDomainAndServicesTests
{
    [Fact]
    public void Film_GetNoteMoyenne_ReturnsRoundedAverageOrNull()
    {
        var film = new Film { Titre = "Mortal Engines" };
        Assert.Null(film.GetNoteMoyenne());

        film.Avis.Add(new Avis { Note = 4 });
        film.Avis.Add(new Avis { Note = 5 });
        film.Avis.Add(new Avis { Note = 4 });

        Assert.Equal(4.33, film.GetNoteMoyenne());
    }

    [Fact]
    public void Utilisateur_ModifierProfil_UpdatesTrimmedValues()
    {
        var user = new Utilisateur { Nom = "Old", Prenom = "Name", Telephone = "0600000000" };
        user.ModifierProfil(" YACOUBI ", " Yasser ", " +212 6 12 34 56 78 ");

        Assert.Equal("YACOUBI", user.Nom);
        Assert.Equal("Yasser", user.Prenom);
        Assert.Equal("+212 6 12 34 56 78", user.Telephone);
        Assert.Equal("Yasser YACOUBI", user.NomComplet);
    }

    [Fact]
    public void Salle_GenererPlanSieges_ConfiguresCapacityVipAndPmrSeats()
    {
        var salle = new Salle
        {
            Id = 1,
            Nom = "Salle 1",
            NombreRangees = 4,
            SiegesParRangee = 5
        };

        var sieges = salle.GenererPlanSieges(supplementVip: 25m).ToList();

        Assert.Equal(20, sieges.Count);
        Assert.Equal(20, salle.Capacite);

        // First row: standard
        Assert.All(sieges.Where(s => s.Rangee == "A"), s =>
        {
            Assert.Equal(TypeSiege.Standard, s.TypeSiege);
            Assert.Equal(0m, s.SupplementPrix);
        });

        // Last row (D): first and last PMR, middle VIP
        var lastRow = sieges.Where(s => s.Rangee == "D").OrderBy(s => s.Numero).ToList();
        Assert.Equal("D1", lastRow[0].Code);
        Assert.Equal(TypeSiege.PMR, lastRow[0].TypeSiege);
        Assert.Equal("D5", lastRow[4].Code);
        Assert.Equal(TypeSiege.PMR, lastRow[4].TypeSiege);

        foreach (var vip in lastRow.Skip(1).Take(3))
        {
            Assert.Equal(TypeSiege.VIP, vip.TypeSiege);
            Assert.Equal(25m, vip.SupplementPrix);
        }
    }

    [Fact]
    public void Seance_CalculerDateHeureFin_And_Chevauche_Respects20MinMargin()
    {
        var debut = new DateTime(2026, 12, 24, 18, 0, 0, DateTimeKind.Utc);
        var seance = new Seance { DateHeureDebut = debut };

        seance.CalculerDateHeureFin(120);

        Assert.Equal(debut.AddMinutes(140), seance.DateHeureFin);
        Assert.True(seance.Chevauche(debut.AddMinutes(130), debut.AddMinutes(200)));
        Assert.False(seance.Chevauche(debut.AddMinutes(140), debut.AddMinutes(220)));

        seance.Statut = StatutSeance.Annulee;
        Assert.False(seance.Chevauche(debut, seance.DateHeureFin));
    }

    [Fact]
    public void Reservation_CalculerTotal_AppliesValidPromotion()
    {
        var now = new DateTime(2026, 12, 23, 10, 0, 0, DateTimeKind.Utc);
        var promo = new Promotion
        {
            Code = "CINE20",
            PourcentageReduction = 20m,
            DateDebut = now.AddDays(-1),
            DateFin = now.AddDays(5),
            EstActive = true
        };

        var reservation = new Reservation
        {
            DateReservation = now,
            Promotion = promo,
            Billets =
            [
                new Billet { PrixFinal = 100m },
                new Billet { PrixFinal = 100m }
            ]
        };

        Assert.Equal(160m, reservation.CalculerTotal());

        promo.EstActive = false;
        Assert.Equal(200m, reservation.CalculerTotal());
    }

    [Fact]
    public void Reservation_Lifecycle_Confirmer_PeutEtreAnnulee_Annuler_Expirer()
    {
        var now = new DateTime(2026, 12, 23, 10, 0, 0, DateTimeKind.Utc);
        var seance = new Seance { DateHeureDebut = now.AddHours(3) };

        var reservation = new Reservation
        {
            Statut = StatutReservation.EnAttente,
            DateExpiration = now.AddMinutes(10),
            Seance = seance,
            Billets = [new Billet { CodeQR = "QR-1" }]
        };

        reservation.Confirmer();
        Assert.Equal(StatutReservation.Confirmee, reservation.Statut);
        Assert.Null(reservation.DateExpiration);
        Assert.True(reservation.PeutEtreAnnulee(now));
        Assert.False(reservation.PeutEtreAnnulee(now.AddHours(2))); // Only 1h remaining

        reservation.Annuler(now);
        Assert.Equal(StatutReservation.Annulee, reservation.Statut);

        var expiring = new Reservation { Statut = StatutReservation.EnAttente };
        expiring.Expirer();
        Assert.Equal(StatutReservation.Expiree, expiring.Statut);
    }

    [Fact]
    public void Reservation_PeutEtreAnnulee_ReturnsFalseWhenTicketUsed()
    {
        var now = new DateTime(2026, 12, 23, 10, 0, 0, DateTimeKind.Utc);
        var reservation = new Reservation
        {
            Statut = StatutReservation.Confirmee,
            Seance = new Seance { DateHeureDebut = now.AddHours(5) },
            Billets = [new Billet { CodeQR = "QR-USED", EstUtilise = true }]
        };

        Assert.False(reservation.PeutEtreAnnulee(now));
    }

    [Fact]
    public void Billet_ValiderEntree_SucceedsOnceAndRejectsDoubleScan()
    {
        var billet = new Billet { CodeQR = "DEMO-0142-F7" };
        var scanTime = new DateTime(2026, 12, 23, 18, 0, 0, DateTimeKind.Utc);

        billet.ValiderEntree(scanTime);

        Assert.True(billet.EstUtilise);
        Assert.Equal(scanTime, billet.DateValidation);
        Assert.Throws<InvalidOperationException>(() => billet.ValiderEntree(scanTime.AddMinutes(1)));
    }

    [Theory]
    [InlineData(100, CategorieTarif.Normal, 0, 100)]
    [InlineData(70, CategorieTarif.Etudiant, 0, 56)]
    [InlineData(100, CategorieTarif.Enfant, 0, 65)]
    [InlineData(100, CategorieTarif.VIP, 0, 125)]
    [InlineData(100, CategorieTarif.VIP, 35, 135)]
    public void TarificationService_CalculerPrixBillet_MatchesBusinessRules(
        decimal basePrice,
        CategorieTarif categorie,
        decimal supplement,
        decimal expected)
    {
        var service = new TarificationService();
        Assert.Equal(expected, service.CalculerPrixBillet(basePrice, categorie, supplement));
    }

    [Fact]
    public void TarificationService_CalculerMontantTotal_AppliesPromoPercentage()
    {
        var service = new TarificationService();
        var total = service.CalculerMontantTotal([100m, 56m, 125m], pourcentageReduction: 20m);
        Assert.Equal(224.80m, total);
    }

    [Fact]
    public void JwtTokenService_GenerateRefreshToken_ReturnsUniqueBase64Tokens()
    {
        var config = new ConfigurationBuilder().Build();
        var service = new JwtTokenService(config);

        var t1 = service.GenerateRefreshToken();
        var t2 = service.GenerateRefreshToken();

        Assert.False(string.IsNullOrWhiteSpace(t1));
        Assert.NotEqual(t1, t2);
        Assert.Equal(64, Convert.FromBase64String(t1).Length);
    }

    [Theory]
    [InlineData("business", HttpStatusCode.BadRequest)]
    [InlineData("forbidden", HttpStatusCode.Forbidden)]
    [InlineData("notfound", HttpStatusCode.NotFound)]
    [InlineData("conflict", HttpStatusCode.Conflict)]
    public async Task GlobalExceptionMiddleware_MapsDomainExceptionsToExpectedHttpStatus(
        string exceptionType,
        HttpStatusCode expectedStatus)
    {
        var middleware = new GlobalExceptionMiddleware(
            next: _ => throw exceptionType switch
            {
                "business" => new BusinessRuleException("Règle violée"),
                "forbidden" => new ForbiddenException("Accès refusé"),
                "notfound" => new NotFoundException("Introuvable"),
                "conflict" => new ConflictException("Conflit"),
                _ => new Exception("Erreur")
            },
            logger: NullLogger<GlobalExceptionMiddleware>.Instance,
            environment: new StubHostEnvironment());

        var context = new DefaultHttpContext();
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        Assert.Equal((int)expectedStatus, context.Response.StatusCode);
    }

    private sealed class StubHostEnvironment : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = Environments.Development;
        public string ApplicationName { get; set; } = "SGSC.Tests";
        public string ContentRootPath { get; set; } = Directory.GetCurrentDirectory();
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }
}
