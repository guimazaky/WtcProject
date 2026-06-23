using System.ComponentModel.DataAnnotations;

namespace wtc_api.Contracts;

public sealed record RegisterRequest(
    [MaxLength(120)] string? Name,
    [Required, MinLength(8), MaxLength(30)] string Phone,
    [Required, EmailAddress, MaxLength(180)] string Email,
    [Required, MinLength(4), MaxLength(128)] string Password,
    [Required, MinLength(4), MaxLength(128)] string ConfirmPassword,
    string? Role);

public sealed record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(4)] string Password);

public sealed record UpdateProfileRequest(
    [Required, MaxLength(120)] string Name);

public sealed record AuthResponse(
    string Token,
    DateTime ExpiresAt,
    UserResponse User);

public sealed record LoginResult(
    AuthResponse? Auth,
    LoginFailureReason? FailureReason);

public enum LoginFailureReason
{
    EmailNotFound,
    InvalidPassword
}

public sealed record UserResponse(
    string Id,
    string Name,
    string Phone,
    string Email,
    string Role);
