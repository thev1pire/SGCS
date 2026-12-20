using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SGSC.Api.DTOs.Common;

namespace SGSC.Api.Controllers;

[ApiController]
[Route("api/health")]
public class HealthController : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    [ProducesResponseType(typeof(HealthResponseDto), StatusCodes.Status200OK)]
    public ActionResult<HealthResponseDto> GetHealth()
    {
        return Ok(new HealthResponseDto(
            Status: "Healthy",
            Service: "SGSC.Api",
            Timestamp: DateTime.UtcNow));
    }
}
