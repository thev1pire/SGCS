using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public class ReservationFilterQueryDto
{
    public string? Recherche { get; set; }
    public StatutReservation? Statut { get; set; }
    public CanalReservation? Canal { get; set; }
    public int? SeanceId { get; set; }
    public int? UtilisateurId { get; set; }
    public DateTime? DateDebut { get; set; }
    public DateTime? DateFin { get; set; }
    public bool? Historique { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
