using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Auth;

public class UpdateProfileRequestDto
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Prenom { get; set; } = string.Empty;

    [MaxLength(30)]
    public string Telephone { get; set; } = string.Empty;
}
