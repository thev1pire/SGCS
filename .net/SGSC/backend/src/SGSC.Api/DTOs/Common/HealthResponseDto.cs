namespace SGSC.Api.DTOs.Common;

public record HealthResponseDto(
    string Status,
    string Service,
    DateTime Timestamp);
