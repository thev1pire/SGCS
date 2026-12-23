namespace SGSC.Api.DTOs.Dashboard;

public record DashboardStatsDto(
    decimal RecettesDuJour,
    decimal ObjectifJournalier,
    double TendanceRecettesPourcent,
    int BilletsVendus,
    double PourcentageEnLigne,
    double PourcentageGuichet,
    double TauxRemplissageMoyen,
    int NombreSallesActives,
    int SeancesProgrammees,
    int NombreConflitsHoraires,
    IReadOnlyList<TopFilmMetricDto> TopFilms,
    IReadOnlyList<RepartitionCanalDto> RepartitionCanaux,
    IReadOnlyList<RecetteJournaliereDto> EvolutionRecettes,
    IReadOnlyList<RecentReservationDto> DernieresReservations);
