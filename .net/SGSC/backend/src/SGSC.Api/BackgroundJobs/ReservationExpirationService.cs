using Microsoft.EntityFrameworkCore;
using SGSC.Api.Data;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.BackgroundJobs;

/// <summary>
/// Tâche de fond (RG-07) libérant automatiquement les réservations "EnAttente"
/// dont le verrouillage temporaire de 10 minutes a expiré.
/// </summary>
public class ReservationExpirationService : BackgroundService
{
    private static readonly TimeSpan CheckInterval = TimeSpan.FromMinutes(1);

    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ReservationExpirationService> _logger;

    public ReservationExpirationService(
        IServiceScopeFactory scopeFactory,
        ILogger<ReservationExpirationService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("ReservationExpirationService démarré (intervalle: {Interval}).", CheckInterval);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(CheckInterval, stoppingToken);
                await ExpirePendingReservationsAsync(stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Impossible de vérifier les réservations expirées (la base de données n'est peut-être pas encore migrée).");
            }
        }
    }

    public async Task<int> ExpirePendingReservationsAsync(CancellationToken cancellationToken = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<CinemaDbContext>();

        var now = DateTime.UtcNow;
        var expiredReservations = await dbContext.Reservations
            .Where(r => r.Statut == StatutReservation.EnAttente
                        && r.DateExpiration.HasValue
                        && r.DateExpiration.Value <= now)
            .ToListAsync(cancellationToken);

        if (expiredReservations.Count == 0)
        {
            return 0;
        }

        foreach (var reservation in expiredReservations)
        {
            reservation.Statut = StatutReservation.Expiree;
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("{Count} réservation(s) expirée(s) ont été libérées.", expiredReservations.Count);
        return expiredReservations.Count;
    }
}
