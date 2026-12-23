using SGSC.Api.DTOs.Dashboard;

namespace SGSC.Api.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync(DateOnly? date = null, CancellationToken cancellationToken = default);
}
