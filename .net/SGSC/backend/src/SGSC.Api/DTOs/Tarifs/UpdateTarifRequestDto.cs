using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Tarifs;

public class UpdateTarifRequestDto
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    public CategorieTarif? CategorieTarif { get; set; }

    [Range(0, 10000)]
    public decimal Valeur { get; set; }

    public UniteTarif Unite { get; set; } = UniteTarif.MAD;

    public bool EstActif { get; set; } = true;
}
