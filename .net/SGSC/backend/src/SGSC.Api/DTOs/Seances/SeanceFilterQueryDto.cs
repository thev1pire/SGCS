using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Seances;

public class SeanceFilterQueryDto
{
    public int? FilmId { get; set; }
    public int? SalleId { get; set; }
    public DateOnly? Date { get; set; }
    public FormatSeance? Format { get; set; }
    public LangueSeance? Langue { get; set; }
    public StatutSeance? Statut { get; set; }
    public bool UniquementFutures { get; set; } = true;
}
