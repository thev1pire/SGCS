using SGSC.Api.DTOs.Films;
using SGSC.Api.DTOs.Salles;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Seances;

public record SeanceDto(
    int Id,
    DateTime DateHeureDebut,
    DateTime DateHeureFin,
    LangueSeance Langue,
    FormatSeance Format,
    decimal PrixBase,
    StatutSeance Statut,
    int FilmId,
    int SalleId,
    FilmDto? Film = null,
    SalleDto? Salle = null,
    int? PlacesDisponibles = null);
