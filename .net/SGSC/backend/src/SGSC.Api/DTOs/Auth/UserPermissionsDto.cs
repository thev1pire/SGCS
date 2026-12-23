using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Auth;

public record UserPermissionsDto(
    int UtilisateurId,
    string Email,
    RoleUtilisateur Role,
    bool CanAccessWebSite,
    bool CanAccessEspaceCaisse,
    bool CanAccessAdminDashboard,
    string DefaultRedirectPath);
