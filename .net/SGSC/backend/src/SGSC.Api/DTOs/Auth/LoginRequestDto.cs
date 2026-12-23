using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Auth;

public class LoginRequestDto
{
    [Required, EmailAddress, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string MotDePasse { get; set; } = string.Empty;
}
