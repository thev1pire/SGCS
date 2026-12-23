namespace SGSC.Api.DTOs.Films;

public record AvisDto(
    int Id,
    int Note,
    string? Commentaire,
    DateTime DateAvis,
    int UtilisateurId,
    int FilmId,
    string? AuteurNom);
