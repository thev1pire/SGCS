namespace SGSC.Api.DTOs.Dashboard;

public record RecetteJournaliereDto(
    DateOnly Date,
    decimal Recettes,
    int NombreBillets);
