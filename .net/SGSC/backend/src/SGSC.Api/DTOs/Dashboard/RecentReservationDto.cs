using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Dashboard;

public record RecentReservationDto(
    int Id,
    string Reference,
    string Spectateur,
    string FilmTitre,
    CanalReservation Canal,
    decimal MontantTotal,
    StatutReservation Statut,
    DateTime DateReservation);
