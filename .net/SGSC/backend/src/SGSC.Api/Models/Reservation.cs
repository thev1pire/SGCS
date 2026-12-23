using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Reservation : BaseEntity
{
    public const int MaxSiegesParReservation = 8;
    public const int DureeVerrouillageMinutes = 10;
    public const int DelaiAnnulationHeures = 2;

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

    public decimal CalculerTotal()
    {
        var sousTotal = Billets.Sum(b => b.PrixFinal);
        if (Promotion is not null && Promotion.EstValide(DateReservation))
        {
            var facteur = 1m - (Promotion.PourcentageReduction / 100m);
            sousTotal *= Math.Max(0m, facteur);
        }

        MontantTotal = Math.Round(sousTotal, 2, MidpointRounding.AwayFromZero);
        return MontantTotal;
    }

    public bool PeutEtreAnnulee(DateTime? nowUtc = null)
    {
        if (Statut != StatutReservation.Confirmee)
            return false;
        if (Billets.Any(b => b.EstUtilise))
            return false;
        if (Seance is null)
            return false;

        var referenceNow = nowUtc ?? DateTime.UtcNow;
        return (Seance.DateHeureDebut - referenceNow) >= TimeSpan.FromHours(DelaiAnnulationHeures);
    }

    public void Confirmer()
    {
        if (Statut != StatutReservation.EnAttente)
            throw new InvalidOperationException("Seule une réservation en attente peut être confirmée.");

        Statut = StatutReservation.Confirmee;
        DateExpiration = null;
    }

    public void Annuler(DateTime? nowUtc = null)
    {
        if (!PeutEtreAnnulee(nowUtc))
            throw new InvalidOperationException($"La réservation ne peut plus être annulée (délai minimum : {DelaiAnnulationHeures}h avant la séance, billets non utilisés et réservation confirmée).");

        Statut = StatutReservation.Annulee;
    }

    public void Expirer()
    {
        if (Statut != StatutReservation.EnAttente)
            throw new InvalidOperationException("Seule une réservation en attente peut expirer.");

        Statut = StatutReservation.Expiree;
    }
}
