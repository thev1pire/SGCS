using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Utilisateur : BaseEntity
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Prenom { get; set; } = string.Empty;

    [Required, EmailAddress, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string MotDePasseHash { get; set; } = string.Empty;

    [MaxLength(30)]
    public string Telephone { get; set; } = string.Empty;

    public RoleUtilisateur Role { get; set; } = RoleUtilisateur.Client;

    public bool EstActif { get; set; } = true;

    public DateTime DateCreation { get; set; } = DateTime.UtcNow;

    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();

    public ICollection<Avis> Avis { get; set; } = new List<Avis>();

    [NotMapped]
    public string NomComplet => $"{Prenom} {Nom}".Trim();

    public void ModifierProfil(string nom, string prenom, string telephone)
    {
        if (string.IsNullOrWhiteSpace(nom))
            throw new ArgumentException("Le nom est obligatoire.", nameof(nom));
        if (string.IsNullOrWhiteSpace(prenom))
            throw new ArgumentException("Le prénom est obligatoire.", nameof(prenom));

        Nom = nom.Trim();
        Prenom = prenom.Trim();
        Telephone = telephone?.Trim() ?? string.Empty;
    }
}
