namespace SGSC.Api.DTOs.Billets;

public record ValidationBilletResponseDto(
    bool EstValide,
    string Message,
    string CodeQR,
    string? FilmTitre = null,
    string? SalleNom = null,
    string? SiegeCode = null,
    DateTime? DateHeureDebut = null,
    DateTime? DateValidation = null,
    bool DejaUtilise = false);
