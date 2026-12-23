using SGSC.Api.DTOs.Common;
using SGSC.Api.DTOs.Utilisateurs;
using SGSC.Api.Models.Enums;

namespace SGSC.Api.Services.Interfaces;

public interface IUtilisateurService
{
    Task<PagedResultDto<UtilisateurDto>> GetAllAsync(string? recherche = null, RoleUtilisateur? role = null, int page = 1, int pageSize = 20, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> CreateAsync(CreateUtilisateurRequestDto request, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> UpdateAsync(int id, UpdateUtilisateurRequestDto request, CancellationToken cancellationToken = default);
    Task<UtilisateurDto> UpdateStatutAsync(int id, bool estActif, CancellationToken cancellationToken = default);
    Task DeleteAsync(int id, CancellationToken cancellationToken = default);
}
