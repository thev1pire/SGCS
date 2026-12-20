using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Film : BaseEntity
{
    [Required, MaxLength(200)]
    public string Titre { get; set; } = string.Empty;

    public string Synopsis { get; set; } = string.Empty;

    [Range(1, 600)]
    public int DureeMinutes { get; set; }

    public DateTime DateSortie { get; set; }

    [MaxLength(150)]
    public string Realisateur { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Acteurs { get; set; } = string.Empty;

    [MaxLength(500)]
    public string AfficheUrl { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? BandeAnnonceUrl { get; set; }

    [MaxLength(20)]
    public string ClassificationAge { get; set; } = "TP";

    public StatutFilm Statut { get; set; } = StatutFilm.Affiche;

    public bool EstActif { get; set; } = true;

    public ICollection<Genre> Genres { get; set; } = new List<Genre>();

    public ICollection<Seance> Seances { get; set; } = new List<Seance>();

    public ICollection<Avis> Avis { get; set; } = new List<Avis>();
}
