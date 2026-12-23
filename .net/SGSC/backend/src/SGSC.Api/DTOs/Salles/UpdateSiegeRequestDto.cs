using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Salles;

public class UpdateSiegeRequestDto
{
    public TypeSiege TypeSiege { get; set; } = TypeSiege.Standard;

    [Range(0, 1000)]
    public decimal SupplementPrix { get; set; }

    public bool EstActif { get; set; } = true;
}
