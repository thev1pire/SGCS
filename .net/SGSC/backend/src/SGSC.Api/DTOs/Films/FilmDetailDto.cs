using SGSC.Api.DTOs.Seances;

namespace SGSC.Api.DTOs.Films;

public record FilmDetailDto(
    FilmDto Film,
    IReadOnlyList<SeanceDto> Seances,
    IReadOnlyList<AvisDto> Avis);
