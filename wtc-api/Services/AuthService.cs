using wtc_api.Data;
using wtc_api.Contracts;
using wtc_api.Models;

namespace wtc_api.Services;

public sealed class AuthService
{
    private readonly IUserRepository _users;
    private readonly PasswordHasher _passwordHasher;
    private readonly JwtTokenService _jwtTokenService;

    public AuthService(IUserRepository users, PasswordHasher passwordHasher, JwtTokenService jwtTokenService)
    {
        _users = users;
        _passwordHasher = passwordHasher;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = NormalizeEmail(request.Email);
        var phone = request.Phone.Trim();
        var role = string.IsNullOrWhiteSpace(request.Role)
            ? UserRole.Cliente
            : request.Role.Trim().ToLowerInvariant();

        if (request.Password != request.ConfirmPassword)
        {
            throw new InvalidOperationException("As senhas nao conferem.");
        }

        if (!UserRole.IsValid(role))
        {
            throw new InvalidOperationException("Role invalida. Use operador ou cliente.");
        }

        var existingUser = await _users.FindByEmailAsync(email, cancellationToken);

        if (existingUser is not null)
        {
            throw new InvalidOperationException("Ja existe um usuario com este email.");
        }

        var user = new User
        {
            Name = string.IsNullOrWhiteSpace(request.Name) ? email : request.Name.Trim(),
            Phone = phone,
            Email = email,
            PasswordHash = _passwordHasher.Hash(request.Password),
            Role = role
        };

        await _users.CreateAsync(user, cancellationToken);

        return CreateAuthResponse(user);
    }

    public async Task<LoginResult> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var email = NormalizeEmail(request.Email);
        var user = await _users.FindByEmailAsync(email, cancellationToken);

        if (user is null)
        {
            return new LoginResult(null, LoginFailureReason.EmailNotFound);
        }

        if (!_passwordHasher.Verify(request.Password, user.PasswordHash))
        {
            return new LoginResult(null, LoginFailureReason.InvalidPassword);
        }

        return new LoginResult(CreateAuthResponse(user), null);
    }

    public async Task<UserResponse?> GetUserAsync(string userId, CancellationToken cancellationToken)
    {
        var user = await _users.FindByIdAsync(userId, cancellationToken);

        return user is null ? null : ToResponse(user);
    }

    public async Task<UserResponse?> UpdateProfileAsync(string userId, UpdateProfileRequest request, CancellationToken cancellationToken)
    {
        var user = await _users.FindByIdAsync(userId, cancellationToken);

        if (user is null)
        {
            return null;
        }

        user.Name = request.Name.Trim();
        await _users.UpdateAsync(user, cancellationToken);

        return ToResponse(user);
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        return _users.EnsureIndexesAsync(cancellationToken);
    }

    private AuthResponse CreateAuthResponse(User user)
    {
        var token = _jwtTokenService.CreateToken(user);

        return new AuthResponse(token.Token, token.ExpiresAt, ToResponse(user));
    }

    private static UserResponse ToResponse(User user)
    {
        return new UserResponse(user.Id ?? string.Empty, user.Name, user.Phone, user.Email, user.Role);
    }

    private static string NormalizeEmail(string email)
    {
        return email.Trim().ToLowerInvariant();
    }
}
