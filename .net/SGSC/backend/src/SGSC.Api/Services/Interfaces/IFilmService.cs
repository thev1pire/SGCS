using SGSC.Api.DTOs.Common;
using SGSC.Api.DTOs.Films;

namespace SGSC.Api.Services.Interfaces;

public interface IFilmService
{
    Task<PagedResultDto<FilmDto>> GetAllAsync(FilmFilterQueryDto query, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<FilmDto>> GetEnVedetteAsync(CancellationToken cancellationToken = default);
    Task<FilmDetailDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<FilmDto> CreateAsync(CreateFilmRequestDto request, CancellationToken cancellationToken = default);
    Task<FilmDto> UpdateAsync(int id, UpdateFilmRequestDto request, CancellationToken cancellationToken = default);
    Task ArchiverAsync(int id, CancellationToken cancellationToken = default);
}
