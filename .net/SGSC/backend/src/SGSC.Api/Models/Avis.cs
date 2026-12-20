using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.Models;

public class Avis : BaseEntity
{
    [Range(1, 5)]
    public int Note { get; set; }

    [MaxLength(2000)]
    public string? Commentaire { get; set; }

    public DateTime DateAvis { get; set; } = DateTime.UtcNow;

    public int UtilisateurId { get; set; }

    public Utilisateur? Utilisateur { get; set; }

    public int FilmId { get; set; }

    public Film? Film { get; set; }
}
