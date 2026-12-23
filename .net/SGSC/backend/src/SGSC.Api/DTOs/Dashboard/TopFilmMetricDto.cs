namespace SGSC.Api.DTOs.Dashboard;

public record TopFilmMetricDto(
    int FilmId,
    string Titre,
    decimal Recettes,
    double TauxRemplissage,
    int NombreBilletsVendus);
