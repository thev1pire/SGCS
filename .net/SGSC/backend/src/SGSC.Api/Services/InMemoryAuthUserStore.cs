using System.Collections.Concurrent;
using SGSC.Api.Models;
using SGSC.Api.Models.Enums;
using SGSC.Api.Services.Interfaces;

namespace SGSC.Api.Services;

/// <summary>
/// Magasin d'authentification en mémoire (sans DAO ni base de données),
/// aligné sur les comptes de démonstration du frontend (AuthContext.tsx).
/// Remplaçable ultérieurement par une implémentation EF Core / DAO via IAuthUserStore.
/// </summary>
public class InMemoryAuthUserStore : IAuthUserStore
{
    private readonly ConcurrentDictionary<int, Utilisateur> _usersById = new();
    private readonly ConcurrentDictionary<string, int> _userIdByEmail = new(StringComparer.OrdinalIgnoreCase);
    private readonly ConcurrentDictionary<string, RefreshTokenEntry> _refreshTokens = new(StringComparer.Ordinal);
    private int _nextId = 300;

    public InMemoryAuthUserStore(IPasswordHasherService passwordHasher)
    {
        ArgumentNullException.ThrowIfNull(passwordHasher);

        SeedUser(passwordHasher, new Utilisateur
        {
            Id = 101,
            Nom = "YACOUBI",
            Prenom = "Yasser",
            Email = "client@example.com",
            Telephone = "+212 6 12 34 56 78",
            Role = RoleUtilisateur.Client,
            EstActif = true,
            DateCreation = new DateTime(2026, 1, 15, 10, 0, 0, DateTimeKind.Utc)
        }, "Client@1234");

        SeedUser(passwordHasher, new Utilisateur
        {
            Id = 201,
            Nom = "HANI",
            Prenom = "Issam",
            Email = "guichet@example.com",
            Telephone = "+212 6 98 76 54 32",
            Role = RoleUtilisateur.Caissier,
            EstActif = true,
            DateCreation = new DateTime(2026, 1, 10, 9, 0, 0, DateTimeKind.Utc)
        }, "Caissier@1234");

        SeedUser(passwordHasher, new Utilisateur
        {
            Id = 1,
            Nom = "AGAZZOUM",
            Prenom = "Ahmed Amine",
            Email = "admin@example.com",
            Telephone = "+212 6 00 11 22 33",
            Role = RoleUtilisateur.Admin,
            EstActif = true,
            DateCreation = new DateTime(2026, 1, 1, 8, 0, 0, DateTimeKind.Utc)
        }, "Admin@1234");
    }

    public Utilisateur? FindByEmail(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return null;

        var normalized = email.Trim().ToLowerInvariant();
        return _userIdByEmail.TryGetValue(normalized, out var id) && _usersById.TryGetValue(id, out var user)
            ? user
            : null;
    }

    public Utilisateur? FindById(int id)
        => _usersById.TryGetValue(id, out var user) ? user : null;

    public bool EmailExists(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return false;

        return _userIdByEmail.ContainsKey(email.Trim().ToLowerInvariant());
    }

    public Utilisateur Add(Utilisateur utilisateur)
    {
        ArgumentNullException.ThrowIfNull(utilisateur);

        var normalized = utilisateur.Email.Trim().ToLowerInvariant();
        utilisateur.Email = normalized;
        utilisateur.Id = Interlocked.Increment(ref _nextId);

        if (!_userIdByEmail.TryAdd(normalized, utilisateur.Id))
            throw new InvalidOperationException($"Un compte avec l'adresse e-mail '{normalized}' existe déjà.");

        _usersById[utilisateur.Id] = utilisateur;
        return utilisateur;
    }

    public void SaveRefreshToken(string refreshToken, int utilisateurId, DateTime expiresAtUtc)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(refreshToken);
        _refreshTokens[refreshToken] = new RefreshTokenEntry(utilisateurId, expiresAtUtc);
    }

    public int? ConsumeRefreshToken(string refreshToken, DateTime nowUtc)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
            return null;

        if (!_refreshTokens.TryRemove(refreshToken, out var entry))
            return null;

        return entry.ExpiresAtUtc > nowUtc ? entry.UtilisateurId : null;
    }

    public void RevokeAllRefreshTokens(int utilisateurId)
    {
        foreach (var (token, entry) in _refreshTokens)
        {
            if (entry.UtilisateurId == utilisateurId)
            {
                _refreshTokens.TryRemove(token, out _);
            }
        }
    }

    private void SeedUser(IPasswordHasherService passwordHasher, Utilisateur user, string plainPassword)
    {
        user.Email = user.Email.Trim().ToLowerInvariant();
        user.MotDePasseHash = passwordHasher.HashPassword(user, plainPassword);
        _usersById[user.Id] = user;
        _userIdByEmail[user.Email] = user.Id;
    }

    private sealed record RefreshTokenEntry(int UtilisateurId, DateTime ExpiresAtUtc);
}
