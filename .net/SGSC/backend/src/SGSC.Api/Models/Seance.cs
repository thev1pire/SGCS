using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Seance : BaseEntity
{
    public const int MargeNettoyageMinutes = 20;

    public DateTime DateHeureDebut { get; set; }

    public DateTime DateHeureFin { get; set; }

    public LangueSeance Langue { get; set; } = LangueSeance.VF;

    public FormatSeance Format { get; set; } = FormatSeance.F2D;

    public decimal PrixBase { get; set; }

    public StatutSeance Statut { get; set; } = StatutSeance.Programmee;

    public int FilmId { get; set; }

    public Film? Film { get; set; }

    public int SalleId { get; set; }

    public Salle? Salle { get; set; }

    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    public ICollection<Billet> Billets { get; set; } = new List<Billet>();

    public bool EstFuture(DateTime? nowUtc = null) => DateHeureDebut > (nowUtc ?? DateTime.UtcNow);

    public void CalculerDateHeureFin(int dureeFilmMinutes, int margeMinutes = MargeNettoyageMinutes)
    {
        if (dureeFilmMinutes <= 0)
            throw new ArgumentOutOfRangeException(nameof(dureeFilmMinutes), "La durée du film doit être supérieure à 0 minute.");
        if (margeMinutes < 0)
            throw new ArgumentOutOfRangeException(nameof(margeMinutes), "La marge de nettoyage ne peut pas être négative.");

        DateHeureFin = DateHeureDebut.AddMinutes(dureeFilmMinutes + margeMinutes);
    }

    public bool Chevauche(DateTime debut, DateTime fin) =>
        Statut != StatutSeance.Annulee && DateHeureDebut < fin && debut < DateHeureFin;
}
