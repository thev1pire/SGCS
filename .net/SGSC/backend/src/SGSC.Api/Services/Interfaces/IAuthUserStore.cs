using SGSC.Api.Models;

namespace SGSC.Api.Services.Interfaces;

public interface IAuthUserStore
{
    Utilisateur? FindByEmail(string email);
    Utilisateur? FindById(int id);
    bool EmailExists(string email);
    Utilisateur Add(Utilisateur utilisateur);
    void SaveRefreshToken(string refreshToken, int utilisateurId, DateTime expiresAtUtc);
    int? ConsumeRefreshToken(string refreshToken, DateTime nowUtc);
    void RevokeAllRefreshTokens(int utilisateurId);
}
