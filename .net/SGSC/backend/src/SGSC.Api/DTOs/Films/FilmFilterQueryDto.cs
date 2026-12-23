using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Films;

public class FilmFilterQueryDto
{
    public string? Recherche { get; set; }
    public string? Genre { get; set; }
    public int? GenreId { get; set; }
    public StatutFilm? Statut { get; set; }
    public FormatSeance? Format { get; set; }
    public LangueSeance? Langue { get; set; }
    public DateOnly? Date { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
