using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Reservation : BaseEntity
{
    [Required, MaxLength(50)]
    public string Reference { get; set; } = string.Empty;

    public DateTime DateReservation { get; set; } = DateTime.UtcNow;

    public DateTime? DateExpiration { get; set; }

    public decimal MontantTotal { get; set; }

    public StatutReservation Statut { get; set; } = StatutReservation.EnAttente;

    public CanalReservation Canal { get; set; } = CanalReservation.EnLigne;

    public int? UtilisateurId { get; set; }

    public Utilisateur? Utilisateur { get; set; }

    public int SeanceId { get; set; }

    public Seance? Seance { get; set; }

    public int? PromotionId { get; set; }

    public Promotion? Promotion { get; set; }

    public ICollection<Billet> Billets { get; set; } = new List<Billet>();

    public Paiement? Paiement { get; set; }
}
