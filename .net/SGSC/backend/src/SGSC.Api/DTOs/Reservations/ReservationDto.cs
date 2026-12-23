using SGSC.Api.DTOs.Seances;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public record ReservationDto(
    int Id,
    string Reference,
    DateTime DateReservation,
    DateTime? DateExpiration,
    decimal MontantTotal,
    StatutReservation Statut,
    CanalReservation Canal,
    int? UtilisateurId,
    string? UtilisateurNom,
    int SeanceId,
    int? PromotionId,
    SeanceDto? Seance = null,
    IReadOnlyList<BilletDto>? Billets = null,
    PaiementDto? Paiement = null,
    bool PeutEtreAnnulee = false);
