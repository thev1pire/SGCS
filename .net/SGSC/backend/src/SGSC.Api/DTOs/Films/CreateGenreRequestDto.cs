using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Films;

public class CreateGenreRequestDto
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;
}
