using SGSC.Api.DTOs.Films;

namespace SGSC.Api.Services.Interfaces;

public interface IGenreService
{
    Task<IReadOnlyList<GenreDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<GenreDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<GenreDto> CreateAsync(CreateGenreRequestDto request, CancellationToken cancellationToken = default);
    Task<GenreDto> UpdateAsync(int id, CreateGenreRequestDto request, CancellationToken cancellationToken = default);
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
