using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Salles;

public record SalleDto(
    int Id,
    string Nom,
    int Capacite,
    int NombreRangees,
    int SiegesParRangee,
    TypeProjection TypeProjection,
    bool EstActive);
