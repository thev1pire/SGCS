using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Paiement : BaseEntity
{
    public decimal Montant { get; set; }

    public ModePaiement ModePaiement { get; set; } = ModePaiement.CarteBancaire;

    public StatutPaiement Statut { get; set; } = StatutPaiement.EnAttente;

    [MaxLength(120)]
    public string ReferenceTransaction { get; set; } = string.Empty;

    public DateTime DatePaiement { get; set; } = DateTime.UtcNow;

    public int ReservationId { get; set; }

    public Reservation? Reservation { get; set; }
}
