namespace SGSC.Api.DTOs.Tarifs;

public record ValidatePromotionResponseDto(
    bool EstValide,
    string Code,
    decimal PourcentageReduction,
    string Message);
