using SGSC.Api.DTOs.Auth;
using SGSC.Api.DTOs.Utilisateurs;
using SGSC.Api.Exceptions;
using SGSC.Api.Models;
using SGSC.Api.Models.Enums;
using SGSC.Api.Services.Interfaces;

namespace SGSC.Api.Services;

public class AuthService : IAuthService
{
    private static readonly TimeSpan RefreshTokenLifetime = TimeSpan.FromDays(7);

    private readonly IAuthUserStore _userStore;
    private readonly IPasswordHasherService _passwordHasher;
    private readonly IJwtTokenService _jwtTokenService;

    public AuthService(
        IAuthUserStore userStore,
        IPasswordHasherService passwordHasher,
        IJwtTokenService jwtTokenService)
    {
        _userStore = userStore;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public Task<AuthResponseDto> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        if (_userStore.EmailExists(normalizedEmail))
            throw new ConflictException($"Un compte existe déjà avec l'adresse e-mail '{normalizedEmail}'.");

        if (request.MotDePasse != request.ConfirmationMotDePasse)
            throw new BusinessRuleException("Le mot de passe et sa confirmation ne correspondent pas.");

        if (!Enum.IsDefined(typeof(RoleUtilisateur), request.Role))
            throw new BusinessRuleException("Le rôle sélectionné est invalide.");

        var utilisateur = new Utilisateur
        {
            Nom = request.Nom.Trim(),
            Prenom = request.Prenom.Trim(),
            Email = normalizedEmail,
            Telephone = request.Telephone.Trim(),
            Role = request.Role,
            EstActif = true,
            DateCreation = DateTime.UtcNow
        };

        utilisateur.MotDePasseHash = _passwordHasher.HashPassword(utilisateur, request.MotDePasse);
        _userStore.Add(utilisateur);

        return Task.FromResult(IssueAuthResponse(utilisateur));
    }

    public Task<AuthResponseDto> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var utilisateur = _userStore.FindByEmail(normalizedEmail);

        if (utilisateur is null || !_passwordHasher.VerifyPassword(utilisateur, utilisateur.MotDePasseHash, request.MotDePasse))
            throw new UnauthorizedAccessException("Adresse e-mail ou mot de passe incorrect.");

        if (!utilisateur.EstActif)
            throw new ForbiddenException("Ce compte utilisateur est désactivé.");

        return Task.FromResult(IssueAuthResponse(utilisateur));
    }

    public Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        if (string.IsNullOrWhiteSpace(request.RefreshToken))
            throw new UnauthorizedAccessException("Le jeton de rafraîchissement est invalide ou expiré.");

        var userId = _userStore.ConsumeRefreshToken(request.RefreshToken, DateTime.UtcNow);
        if (!userId.HasValue)
            throw new UnauthorizedAccessException("Le jeton de rafraîchissement est invalide ou expiré.");

        var utilisateur = _userStore.FindById(userId.Value);
        if (utilisateur is null)
            throw new UnauthorizedAccessException("Utilisateur introuvable.");

        if (!utilisateur.EstActif)
            throw new ForbiddenException("Ce compte utilisateur est désactivé.");

        return Task.FromResult(IssueAuthResponse(utilisateur));
    }

    public Task LogoutAsync(int utilisateurId, CancellationToken cancellationToken = default)
    {
        _userStore.RevokeAllRefreshTokens(utilisateurId);
        return Task.CompletedTask;
    }

    public Task<UtilisateurDto> GetCurrentUserAsync(int utilisateurId, CancellationToken cancellationToken = default)
    {
        var utilisateur = GetExistingUser(utilisateurId);
        return Task.FromResult(MapToDto(utilisateur));
    }

    public Task<UtilisateurDto> UpdateProfileAsync(int utilisateurId, UpdateProfileRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var utilisateur = GetExistingUser(utilisateurId);
        utilisateur.ModifierProfil(request.Nom, request.Prenom, request.Telephone);
        return Task.FromResult(MapToDto(utilisateur));
    }

    public Task ChangePasswordAsync(int utilisateurId, ChangePasswordRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var utilisateur = GetExistingUser(utilisateurId);
        if (!_passwordHasher.VerifyPassword(utilisateur, utilisateur.MotDePasseHash, request.AncienMotDePasse))
            throw new UnauthorizedAccessException("L'ancien mot de passe est incorrect.");

        if (request.NouveauMotDePasse != request.ConfirmationMotDePasse)
            throw new BusinessRuleException("Le nouveau mot de passe et sa confirmation ne correspondent pas.");

        utilisateur.MotDePasseHash = _passwordHasher.HashPassword(utilisateur, request.NouveauMotDePasse);
        _userStore.RevokeAllRefreshTokens(utilisateurId);
        return Task.CompletedTask;
    }

    public Task<UserPermissionsDto> GetPermissionsAsync(int utilisateurId, CancellationToken cancellationToken = default)
    {
        var utilisateur = GetExistingUser(utilisateurId);
        var role = utilisateur.Role;

        var permissions = new UserPermissionsDto(
            UtilisateurId: utilisateur.Id,
            Email: utilisateur.Email,
            Role: role,
            CanAccessWebSite: role == RoleUtilisateur.Client,
            CanAccessEspaceCaisse: role == RoleUtilisateur.Caissier,
            CanAccessAdminDashboard: role == RoleUtilisateur.Admin,
            DefaultRedirectPath: role switch
            {
                RoleUtilisateur.Admin => "/admin",
                RoleUtilisateur.Caissier => "/caissier/guichet",
                _ => "/"
            });

        return Task.FromResult(permissions);
    }

    private Utilisateur GetExistingUser(int utilisateurId)
        => _userStore.FindById(utilisateurId)
           ?? throw new NotFoundException($"Utilisateur #{utilisateurId} introuvable.");

    private AuthResponseDto IssueAuthResponse(Utilisateur utilisateur)
    {
        var accessToken = _jwtTokenService.GenerateAccessToken(utilisateur);
        var refreshToken = _jwtTokenService.GenerateRefreshToken();
        _userStore.SaveRefreshToken(refreshToken, utilisateur.Id, DateTime.UtcNow.Add(RefreshTokenLifetime));

        return new AuthResponseDto(
            Token: accessToken,
            RefreshToken: refreshToken,
            Utilisateur: MapToDto(utilisateur));
    }

    private static UtilisateurDto MapToDto(Utilisateur utilisateur)
        => new(
            Id: utilisateur.Id,
            Nom: utilisateur.Nom,
            Prenom: utilisateur.Prenom,
            Email: utilisateur.Email,
            Telephone: utilisateur.Telephone,
            Role: utilisateur.Role,
            EstActif: utilisateur.EstActif,
            DateCreation: utilisateur.DateCreation);
}
