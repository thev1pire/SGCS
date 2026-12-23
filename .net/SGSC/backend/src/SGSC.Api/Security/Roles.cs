using SGSC.Api.Models.Enums;

namespace SGSC.Api.Security;

public static class Roles
{
    public const string Client = nameof(RoleUtilisateur.Client);
    public const string Caissier = nameof(RoleUtilisateur.Caissier);
    public const string Admin = nameof(RoleUtilisateur.Admin);
}
