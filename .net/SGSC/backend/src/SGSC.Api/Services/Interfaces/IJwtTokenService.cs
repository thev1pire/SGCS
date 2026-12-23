using SGSC.Api.Models;

namespace SGSC.Api.Services.Interfaces;

public interface IJwtTokenService
{
    string GenerateAccessToken(Utilisateur utilisateur);
    string GenerateRefreshToken();
}
