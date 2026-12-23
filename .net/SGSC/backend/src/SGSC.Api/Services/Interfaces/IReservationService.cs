using SGSC.Api.DTOs.Common;
using SGSC.Api.DTOs.Reservations;

namespace SGSC.Api.Services.Interfaces;

public interface IReservationService
{
    Task<ReservationDto> CreerReservationAsync(int utilisateurId, CreateReservationRequestDto request, CancellationToken cancellationToken = default);
    Task<ReservationDto> VendreAuGuichetAsync(int? caissierId, PosVenteRequestDto request, CancellationToken cancellationToken = default);
    Task<ReservationDto> PayerAsync(int reservationId, int? utilisateurId, PayerReservationRequestDto request, CancellationToken cancellationToken = default);
    Task<ReservationDto> AnnulerAsync(int reservationId, int utilisateurId, bool isAdmin = false, CancellationToken cancellationToken = default);
    Task<ReservationDto> GetByIdAsync(int reservationId, int? utilisateurId = null, bool isStaff = false, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ReservationDto>> GetMesBilletsAsync(int utilisateurId, bool historique = false, CancellationToken cancellationToken = default);
    Task<PagedResultDto<ReservationDto>> GetAllAsync(ReservationFilterQueryDto query, CancellationToken cancellationToken = default);
}
