using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SGSC.Api.DTOs.Auth;
using SGSC.Api.DTOs.Common;
using SGSC.Api.Security;

namespace SGSC.Api.Controllers;

[ApiController]
[Route("api/access")]
public class AccessController : ControllerBase
{
    [HttpGet("client")]
    [Authorize(Policy = AuthorizationPolicies.ClientAccess)]
    [ProducesResponseType(typeof(SpaceAccessResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status403Forbidden)]
    public ActionResult<SpaceAccessResponseDto> CheckClientAccess()
    {
        var role = User.GetUserRole();
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Utilisateur";

        return Ok(new SpaceAccessResponseDto(
            Space: "Site Web Client",
            FrontendRoute: "/",
            Authorized: true,
            Role: role,
            Utilisateur: userName,
            Message: "Accès autorisé à l'espace client du site web."));
    }

    [HttpGet("caissier")]
    [Authorize(Policy = AuthorizationPolicies.CaissierAccess)]
    [ProducesResponseType(typeof(SpaceAccessResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status403Forbidden)]
    public ActionResult<SpaceAccessResponseDto> CheckCaissierAccess()
    {
        var role = User.GetUserRole();
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Utilisateur";

        return Ok(new SpaceAccessResponseDto(
            Space: "Espace Caisse (Guichet POS)",
            FrontendRoute: "/caissier/guichet",
            Authorized: true,
            Role: role,
            Utilisateur: userName,
            Message: "Accès autorisé à l'espace caisse / guichet."));
    }

    [HttpGet("admin")]
    [Authorize(Policy = AuthorizationPolicies.AdminAccess)]
    [ProducesResponseType(typeof(SpaceAccessResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ApiErrorResponseDto), StatusCodes.Status403Forbidden)]
    public ActionResult<SpaceAccessResponseDto> CheckAdminAccess()
    {
        var role = User.GetUserRole();
        var userName = User.FindFirstValue(ClaimTypes.Name) ?? "Utilisateur";

        return Ok(new SpaceAccessResponseDto(
            Space: "Admin Dashboard",
            FrontendRoute: "/admin",
            Authorized: true,
            Role: role,
            Utilisateur: userName,
            Message: "Accès autorisé au tableau de bord d'administration."));
    }
}
