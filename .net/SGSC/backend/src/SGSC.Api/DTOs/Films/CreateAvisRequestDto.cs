using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Films;

public class CreateAvisRequestDto
{
    [Range(1, 5)]
    public int Note { get; set; }

    [MaxLength(2000)]
    public string? Commentaire { get; set; }
}
