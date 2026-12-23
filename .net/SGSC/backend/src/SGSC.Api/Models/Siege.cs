using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Siege : BaseEntity
{
    [Required, MaxLength(10)]
    public string Rangee { get; set; } = string.Empty;

    [Range(1, 200)]
    public int Numero { get; set; }

    public TypeSiege TypeSiege { get; set; } = TypeSiege.Standard;

    public decimal SupplementPrix { get; set; }

    public bool EstActif { get; set; } = true;

    public int SalleId { get; set; }

    public Salle? Salle { get; set; }

    public ICollection<Billet> Billets { get; set; } = new List<Billet>();

    [NotMapped]
    public string Code => $"{Rangee}{Numero}";

    [NotMapped]
    public EtatSiegeSeance Etat { get; set; } = EtatSiegeSeance.Libre;
}
