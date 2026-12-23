using SGSC.Api.DTOs.Salles;

namespace SGSC.Api.DTOs.Seances;

public record PlanSiegesSeanceDto(
    int SeanceId,
    int SalleId,
    string SalleNom,
    int NombreRangees,
    int SiegesParRangee,
    int CapaciteTotale,
    int PlacesDisponibles,
    IReadOnlyList<SiegeDto> Sieges);
