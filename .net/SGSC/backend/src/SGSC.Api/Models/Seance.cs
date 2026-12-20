using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Seance : BaseEntity
{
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
}
