using SGSC.Api.Models.Enums;
using SGSC.Api.Services.Interfaces;

namespace SGSC.Api.Services;

public class TarificationService : ITarificationService
{
    public const decimal SupplementVipParDefaut = 25m;

    public decimal CalculerPrixBillet(decimal prixBaseSeance, CategorieTarif categorieTarif, decimal supplementSiege = 0m)
    {
        if (prixBaseSeance < 0m)
            throw new ArgumentOutOfRangeException(nameof(prixBaseSeance), "Le prix de base ne peut pas être négatif.");
        if (supplementSiege < 0m)
            throw new ArgumentOutOfRangeException(nameof(supplementSiege), "Le supplément siège ne peut pas être négatif.");

        var coefficient = categorieTarif switch
        {
            CategorieTarif.Normal => 1.0m,
            CategorieTarif.Etudiant => 0.80m,
            CategorieTarif.Enfant => 0.65m,
            CategorieTarif.VIP => 1.0m,
            _ => 1.0m
        };

        var supplement = supplementSiege > 0m
            ? supplementSiege
            : categorieTarif == CategorieTarif.VIP
                ? SupplementVipParDefaut
                : 0m;

        return Math.Round(prixBaseSeance * coefficient, 2, MidpointRounding.AwayFromZero) + supplement;
    }

    public decimal CalculerMontantTotal(IEnumerable<decimal> prixBillets, decimal? pourcentageReduction = null)
    {
        ArgumentNullException.ThrowIfNull(prixBillets);

        var total = prixBillets.Sum();

        if (pourcentageReduction.HasValue)
        {
            if (pourcentageReduction.Value < 0m || pourcentageReduction.Value > 100m)
                throw new ArgumentOutOfRangeException(nameof(pourcentageReduction), "Le pourcentage de réduction doit être compris entre 0 et 100.");

            var facteur = 1m - (pourcentageReduction.Value / 100m);
            total *= facteur;
        }

        return Math.Round(total, 2, MidpointRounding.AwayFromZero);
    }
}
