using SGSC.Api.DTOs.Salles;

namespace SGSC.Api.Services.Interfaces;

public interface ISalleService
{
    Task<IReadOnlyList<SalleDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<SalleDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<SiegeDto>> GetSiegesAsync(int salleId, CancellationToken cancellationToken = default);
    Task<SalleDto> CreateAsync(CreateSalleRequestDto request, CancellationToken cancellationToken = default);
    Task<SalleDto> UpdateAsync(int id, UpdateSalleRequestDto request, CancellationToken cancellationToken = default);
    Task<SiegeDto> UpdateSiegeAsync(int salleId, int siegeId, UpdateSiegeRequestDto request, CancellationToken cancellationToken = default);
    Task ArchiverAsync(int id, CancellationToken cancellationToken = default);
}
