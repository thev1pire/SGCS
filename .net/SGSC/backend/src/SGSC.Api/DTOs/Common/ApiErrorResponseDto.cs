namespace SGSC.Api.DTOs.Common;

public record ApiErrorResponseDto(
    int StatusCode,
    string Message,
    string? Detail,
    DateTime Timestamp);
