using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Seances;

public class UpdateSeanceRequestDto
{
    [Required]
    public DateTime DateHeureDebut { get; set; }

    public LangueSeance Langue { get; set; } = LangueSeance.VF;

    public FormatSeance Format { get; set; } = FormatSeance.F2D;

    [Range(0.01, 10000)]
    public decimal PrixBase { get; set; }

    public StatutSeance Statut { get; set; } = StatutSeance.Programmee;

    [Required]
    public int FilmId { get; set; }

    [Required]
    public int SalleId { get; set; }
}
