using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.DTOs.Tarifs;

public class UpdatePromotionRequestDto
{
    [Required, MaxLength(50)]
    public string Code { get; set; } = string.Empty;

    [Range(0, 100)]
    public decimal PourcentageReduction { get; set; }

    public DateTime DateDebut { get; set; }

    public DateTime DateFin { get; set; }

    public bool EstActive { get; set; } = true;
}
