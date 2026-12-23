using SGSC.Api.Models;

namespace SGSC.Api.Services.Interfaces;

public interface IPasswordHasherService
{
    string HashPassword(Utilisateur utilisateur, string motDePasse);
    bool VerifyPassword(Utilisateur utilisateur, string motDePasseHash, string motDePasse);
}
