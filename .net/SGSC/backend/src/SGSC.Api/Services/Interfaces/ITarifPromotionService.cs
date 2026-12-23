using SGSC.Api.DTOs.Tarifs;

namespace SGSC.Api.Services.Interfaces;

public interface ITarifPromotionService
{
    Task<IReadOnlyList<TarifDto>> GetTarifsAsync(CancellationToken cancellationToken = default);
    Task<TarifDto> CreateTarifAsync(CreateTarifRequestDto request, CancellationToken cancellationToken = default);
    Task<TarifDto> UpdateTarifAsync(int id, UpdateTarifRequestDto request, CancellationToken cancellationToken = default);
    Task DeleteTarifAsync(int id, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PromotionDto>> GetPromotionsAsync(CancellationToken cancellationToken = default);
    Task<PromotionDto> CreatePromotionAsync(CreatePromotionRequestDto request, CancellationToken cancellationToken = default);
    Task<PromotionDto> UpdatePromotionAsync(int id, UpdatePromotionRequestDto request, CancellationToken cancellationToken = default);
    Task DeletePromotionAsync(int id, CancellationToken cancellationToken = default);
    Task<ValidatePromotionResponseDto> ValiderCodePromoAsync(string code, CancellationToken cancellationToken = default);
}
