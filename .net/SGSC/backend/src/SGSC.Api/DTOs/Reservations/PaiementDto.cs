using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public record PaiementDto(
    int Id,
    decimal Montant,
    ModePaiement ModePaiement,
    StatutPaiement Statut,
    string ReferenceTransaction,
    DateTime DatePaiement,
    int ReservationId);
