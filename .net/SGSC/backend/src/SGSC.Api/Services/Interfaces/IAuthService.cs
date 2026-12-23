using SGSC.Api.DTOs.Auth;
using SGSC.Api.DTOs.Utilisateurs;

namespace SGSC.Api.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default);
    Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);
    Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequestDto request, CancellationToken cancellationToken = default);
    Task LogoutAsync(int utilisateurId, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> GetCurrentUserAsync(int utilisateurId, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> UpdateProfileAsync(int utilisateurId, UpdateProfileRequestDto request, CancellationToken cancellationToken = default);
    Task ChangePasswordAsync(int utilisateurId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default);
    Task<UserPermissionsDto> GetPermissionsAsync(int utilisateurId, CancellationToken cancellationToken = default);
}
