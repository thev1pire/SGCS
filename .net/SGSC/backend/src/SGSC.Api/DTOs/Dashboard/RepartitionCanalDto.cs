using SGSC.Api.Models.Enums;

namespace SGSC.Api.DTOs.Dashboard;

public record RepartitionCanalDto(
    CanalReservation Canal,
    double Pourcentage,
    int NombreBillets,
    decimal Recettes);
