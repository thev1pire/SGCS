using SGSC.Api.Models.Enums;

namespace SGSC.Api.Services.Interfaces;

public interface ITarificationService
{
    decimal CalculerPrixBillet(decimal prixBaseSeance, CategorieTarif categorieTarif, decimal supplementSiege = 0m);
    decimal CalculerMontantTotal(IEnumerable<decimal> prixBillets, decimal? pourcentageReduction = null);
}
