using Microsoft.AspNetCore.Identity;
using SGSC.Api.Models;
using SGSC.Api.Services.Interfaces;

namespace SGSC.Api.Services;

public class PasswordHasherService : IPasswordHasherService
{
    private readonly PasswordHasher<Utilisateur> _hasher = new();

    public string HashPassword(Utilisateur utilisateur, string motDePasse)
    {
        ArgumentNullException.ThrowIfNull(utilisateur);
        ArgumentException.ThrowIfNullOrEmpty(motDePasse);

        return _hasher.HashPassword(utilisateur, motDePasse);
    }

    public bool VerifyPassword(Utilisateur utilisateur, string motDePasseHash, string motDePasse)
    {
        ArgumentNullException.ThrowIfNull(utilisateur);
        if (string.IsNullOrEmpty(motDePasseHash) || string.IsNullOrEmpty(motDePasse))
            return false;

        var result = _hasher.VerifyHashedPassword(utilisateur, motDePasseHash, motDePasse);
        return result is PasswordVerificationResult.Success or PasswordVerificationResult.SuccessRehashNeeded;
    }
}
