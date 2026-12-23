using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Tarifs;

public record TarifDto(
    int Id,
    string Nom,
    CategorieTarif? CategorieTarif,
    decimal Valeur,
    UniteTarif Unite,
    bool EstActif);
