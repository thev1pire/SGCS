using SGSC.Api.DTOs.Films;

namespace SGSC.Api.Services.Interfaces;

public interface IAvisService
{
    Task<IReadOnlyList<AvisDto>> GetByFilmAsync(int filmId, CancellationToken cancellationToken = default);
    Task<AvisDto> CreateOrUpdateAsync(int filmId, int utilisateurId, CreateAvisRequestDto request, CancellationToken cancellationToken = default);
    Task DeleteAsync(int avisId, int utilisateurId, bool isAdmin = false, CancellationToken cancellationToken = default);
}
