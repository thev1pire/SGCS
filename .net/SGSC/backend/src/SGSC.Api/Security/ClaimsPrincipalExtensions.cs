using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Security;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal principal)
    {
        ArgumentNullException.ThrowIfNull(principal);

        var rawId = principal.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? principal.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(rawId, out var userId))
            throw new UnauthorizedAccessException("Identifiant utilisateur invalide ou absent du jeton JWT.");

        return userId;
    }

    public static RoleUtilisateur GetUserRole(this ClaimsPrincipal principal)
    {
        ArgumentNullException.ThrowIfNull(principal);

        var rawRole = principal.FindFirstValue(ClaimTypes.Role);
        if (string.IsNullOrWhiteSpace(rawRole) || !Enum.TryParse<RoleUtilisateur>(rawRole, ignoreCase: true, out var role))
            throw new UnauthorizedAccessException("Rôle utilisateur invalide ou absent du jeton JWT.");

        return role;
    }
}
