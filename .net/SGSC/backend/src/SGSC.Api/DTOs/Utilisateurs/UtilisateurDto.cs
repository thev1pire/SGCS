using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Utilisateurs;

public record UtilisateurDto(
    int Id,
    string Nom,
    string Prenom,
    string Email,
    string Telephone,
    RoleUtilisateur Role,
    bool EstActif,
    DateTime DateCreation);
