using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public class PosVenteRequestDto
{
    [Required]
    public int SeanceId { get; set; }

    [Required, MinLength(1)]
    public IReadOnlyList<SiegeReservationItemDto> Sieges { get; set; } = [];

    public ModePaiement ModePaiement { get; set; } = ModePaiement.Especes;

    [MaxLength(50)]
    public string? CodePromo { get; set; }
}
