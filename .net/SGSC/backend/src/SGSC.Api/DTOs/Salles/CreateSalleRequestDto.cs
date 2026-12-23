using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Salles;

public class CreateSalleRequestDto
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    [Range(1, 2000)]
    public int Capacite { get; set; }

    [Range(1, 100)]
    public int NombreRangees { get; set; }

    [Range(1, 100)]
    public int SiegesParRangee { get; set; }

    public TypeProjection TypeProjection { get; set; } = TypeProjection.Standard2D;

    public bool GenererSiegesAutomatiquement { get; set; } = true;
}
