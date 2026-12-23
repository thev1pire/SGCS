using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public class PayerReservationRequestDto
{
    public ModePaiement ModePaiement { get; set; } = ModePaiement.CarteBancaire;

    [MaxLength(50)]
    public string? CodePromo { get; set; }

    [MaxLength(120)]
    public string? ReferencePaiementExterne { get; set; }
}
