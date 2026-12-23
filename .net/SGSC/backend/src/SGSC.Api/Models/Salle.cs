using System.ComponentModel.DataAnnotations;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Models;

public class Salle : BaseEntity
{
    [Required, MaxLength(100)]
    public string Nom { get; set; } = string.Empty;

    [Range(1, 2000)]
    public int Capacite { get; set; }

    [Range(1, 100)]
    public int NombreRangees { get; set; }

    [Range(1, 100)]
    public int SiegesParRangee { get; set; }

    public TypeProjection TypeProjection { get; set; } = TypeProjection.Standard2D;

    public bool EstActive { get; set; } = true;

    public ICollection<Siege> Sieges { get; set; } = new List<Siege>();

    public ICollection<Seance> Seances { get; set; } = new List<Seance>();

    public ICollection<Siege> GenererPlanSieges(decimal supplementVip = 25m)
    {
        if (NombreRangees <= 0)
            throw new ArgumentOutOfRangeException(nameof(NombreRangees), "Le nombre de rangées doit être supérieur à 0.");
        if (SiegesParRangee <= 0)
            throw new ArgumentOutOfRangeException(nameof(SiegesParRangee), "Le nombre de sièges par rangée doit être supérieur à 0.");

        Sieges.Clear();
        bool hasSpecialLastRow = NombreRangees >= 2 && SiegesParRangee >= 3;

        for (int row = 0; row < NombreRangees; row++)
        {
            string rangeeLabel = FormaterRangee(row);
            bool isLastRow = row == NombreRangees - 1;

            for (int numero = 1; numero <= SiegesParRangee; numero++)
            {
                TypeSiege type = TypeSiege.Standard;
                decimal supplement = 0m;

                if (hasSpecialLastRow && isLastRow)
                {
                    if (numero == 1 || numero == SiegesParRangee)
                    {
                        type = TypeSiege.PMR;
                        supplement = 0m;
                    }
                    else
                    {
                        type = TypeSiege.VIP;
                        supplement = supplementVip;
                    }
                }

                Sieges.Add(new Siege
                {
                    Rangee = rangeeLabel,
                    Numero = numero,
                    TypeSiege = type,
                    SupplementPrix = supplement,
                    EstActif = true,
                    SalleId = Id,
                    Salle = this
                });
            }
        }

        Capacite = Sieges.Count;
        return Sieges;
    }

    private static string FormaterRangee(int rowIndex)
    {
        if (rowIndex < 26)
            return ((char)('A' + rowIndex)).ToString();

        int letterIndex = rowIndex % 26;
        int suffix = rowIndex / 26;
        return $"{(char)('A' + letterIndex)}{suffix}";
    }
}
