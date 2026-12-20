using System.ComponentModel.DataAnnotations;

namespace SGSC.Api.Models;

public class Genre : BaseEntity
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    public ICollection<Film> Films { get; set; } = new List<Film>();
}
