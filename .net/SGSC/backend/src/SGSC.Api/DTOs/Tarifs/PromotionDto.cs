namespace SGSC.Api.DTOs.Tarifs;

public record PromotionDto(
    int Id,
    string Code,
    decimal PourcentageReduction,
    DateTime DateDebut,
    DateTime DateFin,
    bool EstActive);
