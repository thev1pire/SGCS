using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Salles;

public record SiegeDto(
    int Id,
    string Code,
    string Rangee,
    int Numero,
    TypeSiege TypeSiege,
    decimal SupplementPrix,
    bool EstActif,
    int SalleId,
    EtatSiegeSeance? Etat = null);
