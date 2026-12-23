using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Tarif : BaseEntity
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    public CategorieTarif? CategorieTarif { get; set; }

    [Range(0, 10000)]
    public decimal Valeur { get; set; }

    public UniteTarif Unite { get; set; } = UniteTarif.MAD;

    public bool EstActif { get; set; } = true;
}
