using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Films;

public record FilmDto(
    int Id,
    string Titre,
    string Synopsis,
    int DureeMinutes,
    DateTime DateSortie,
    string Realisateur,
    string Acteurs,
    string AfficheUrl,
    string? ImageFondUrl,
    string? BandeAnnonceUrl,
    string ClassificationAge,
    string LangueOriginale,
    StatutFilm Statut,
    bool EstActif,
    double? NoteMoyenne,
    double? NoteImdb,
    bool EstEnVedette,
    IReadOnlyList<string> GalerieUrls,
    IReadOnlyList<GenreDto> Genres);
