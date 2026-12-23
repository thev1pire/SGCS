using SGSC.Api.DTOs.Utilisateurs;

namespace SGSC.Api.DTOs.Auth;

public record AuthResponseDto(
    string Token,
    string? RefreshToken,
    UtilisateurDto Utilisateur);
