using SGSC.Api.DTOs.Seances;

namespace SGSC.Api.Services.Interfaces;

public interface ISeanceService
{
    Task<IReadOnlyList<SeanceDto>> GetAllAsync(SeanceFilterQueryDto query, CancellationToken cancellationToken = default);
    Task<SeanceDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<PlanSiegesSeanceDto> GetPlanSiegesAsync(int seanceId, CancellationToken cancellationToken = default);
    Task<SeanceDto> CreateAsync(CreateSeanceRequestDto request, CancellationToken cancellationToken = default);
    Task<SeanceDto> UpdateAsync(int id, UpdateSeanceRequestDto request, CancellationToken cancellationToken = default);
    Task AnnulerAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> VerifierConflitHoraireAsync(int salleId, DateTime debut, DateTime fin, int? excludeSeanceId = null, CancellationToken cancellationToken = default);
}
