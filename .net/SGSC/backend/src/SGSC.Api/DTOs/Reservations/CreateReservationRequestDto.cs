using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public class CreateReservationRequestDto
{
    [Required]
    public int SeanceId { get; set; }

    [Required, MinLength(1), MaxLength(8)]
    public IReadOnlyList<SiegeReservationItemDto> Sieges { get; set; } = [];

    [MaxLength(50)]
    public string? CodePromo { get; set; }

    public CanalReservation Canal { get; set; } = CanalReservation.EnLigne;
}
