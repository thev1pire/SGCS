using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Auth;

public class ChangePasswordRequestDto
{
    [Required]
    public string AncienMotDePasse { get; set; } = string.Empty;

    [Required, MinLength(8), MaxLength(128)]
    public string NouveauMotDePasse { get; set; } = string.Empty;

    [Required, Compare(nameof(NouveauMotDePasse), ErrorMessage = "Les mots de passe ne correspondent pas.")]
    public string ConfirmationMotDePasse { get; set; } = string.Empty;
}
