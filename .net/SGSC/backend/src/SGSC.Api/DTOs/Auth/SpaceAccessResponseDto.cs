using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Auth;

public record SpaceAccessResponseDto(
    string Space,
    string FrontendRoute,
    bool Authorized,
    RoleUtilisateur Role,
    string Utilisateur,
    string Message);
