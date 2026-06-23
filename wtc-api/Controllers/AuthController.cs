using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using wtc_api.Contracts;
using wtc_api.Services;

namespace wtc_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var response = await _authService.RegisterAsync(request, cancellationToken);
            return Created("/api/auth/me", response);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var result = await _authService.LoginAsync(request, cancellationToken);

        if (result.Auth is not null)
        {
            return Ok(result.Auth);
        }

        return result.FailureReason switch
        {
            LoginFailureReason.EmailNotFound => NotFound(new { message = "Nao existe uma conta com este email." }),
            LoginFailureReason.InvalidPassword => Unauthorized(new { message = "Senha incorreta." }),
            _ => Unauthorized(new { message = "Nao foi possivel entrar." })
        };
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me(CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var user = await _authService.GetUserAsync(userId, cancellationToken);

        return user is null ? NotFound() : Ok(user);
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<ActionResult<UserResponse>> UpdateMe(UpdateProfileRequest request, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new { message = "Informe o nome do usuario." });
        }

        var user = await _authService.UpdateProfileAsync(userId, request, cancellationToken);

        return user is null ? NotFound() : Ok(user);
    }

    [Authorize(Roles = "operador")]
    [HttpGet("operador")]
    public ActionResult<object> OperadorOnly()
    {
        return Ok(new { message = "Acesso permitido para operador." });
    }

    [Authorize(Roles = "cliente")]
    [HttpGet("cliente")]
    public ActionResult<object> ClienteOnly()
    {
        return Ok(new { message = "Acesso permitido para cliente." });
    }
}
