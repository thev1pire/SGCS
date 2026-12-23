using SGSC.Api.DTOs.Salles;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public record BilletDto(
    int Id,
    string CodeQR,
    CategorieTarif CategorieTarif,
    decimal PrixFinal,
    bool EstUtilise,
    DateTime? DateValidation,
    int ReservationId,
    int SiegeId,
    int SeanceId,
    SiegeDto? Siege = null);
