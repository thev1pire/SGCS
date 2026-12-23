using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Billet : BaseEntity
{
    [Required, MaxLength(256)]
    public string CodeQR { get; set; } = string.Empty;

    public CategorieTarif CategorieTarif { get; set; } = CategorieTarif.Normal;

    public decimal PrixFinal { get; set; }

    public bool EstUtilise { get; set; }

    public DateTime? DateValidation { get; set; }

    public int ReservationId { get; set; }

    public Reservation? Reservation { get; set; }

    public int SiegeId { get; set; }

    public Siege? Siege { get; set; }

    public int SeanceId { get; set; }

    public Seance? Seance { get; set; }

    public void ValiderEntree(DateTime? nowUtc = null)
    {
        if (EstUtilise)
            throw new InvalidOperationException($"Le billet '{CodeQR}' a déjà été utilisé.");

        EstUtilise = true;
        DateValidation = nowUtc ?? DateTime.UtcNow;
    }
}
