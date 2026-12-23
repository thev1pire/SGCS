using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Reservations;

public class SiegeReservationItemDto
{
    [Required]
    public int SiegeId { get; set; }

    public CategorieTarif CategorieTarif { get; set; } = CategorieTarif.Normal;
}
