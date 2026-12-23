using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Billets;

public class ValiderBilletRequestDto
{
    [Required, MaxLength(256)]
    public string CodeQR { get; set; } = string.Empty;

    public int? SeanceId { get; set; }
}
