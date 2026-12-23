using SGSC.Api.DTOs.Billets;
using SGSC.Api.DTOs.Reservations;

namespace SGSC.Api.Services.Interfaces;

public interface IBilletService
{
    Task<ValidationBilletResponseDto> ValiderEntreeAsync(ValiderBilletRequestDto request, CancellationToken cancellationToken = default);
    Task<BilletDto> GetByCodeQrAsync(string codeQr, CancellationToken cancellationToken = default);
    Task<byte[]> GenererPdfAsync(int billetId, int? utilisateurId = null, bool isStaff = false, CancellationToken cancellationToken = default);
}
