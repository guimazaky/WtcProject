using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using wtc_api.Contracts;
using wtc_api.Services;

namespace wtc_api.Controllers;

[ApiController]
[Authorize]
[Route("api/messages")]
public sealed class MessagesController : ControllerBase
{
    private readonly MessageService _messageService;

    public MessagesController(MessageService messageService)
    {
        _messageService = messageService;
    }

    [HttpGet("users")]
    public async Task<ActionResult<IReadOnlyCollection<UserResponse>>> Users(CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var users = await _messageService.ListAvailableUsersAsync(userId, cancellationToken);

        return Ok(users);
    }

    [HttpGet("conversations")]
    public async Task<ActionResult<IReadOnlyCollection<ConversationSummaryResponse>>> Conversations(CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var conversations = await _messageService.ListConversationsAsync(userId, cancellationToken);

        return Ok(conversations);
    }

    [HttpGet("campaigns")]
    public async Task<ActionResult<IReadOnlyCollection<CampaignMessageResponse>>> Campaigns(CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var campaigns = await _messageService.ListCampaignsAsync(userId, cancellationToken);

        return Ok(campaigns);
    }

    [HttpPost("campaigns")]
    public async Task<ActionResult<CampaignMessageResponse>> CreateCampaign(CreateCampaignRequest request, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var campaign = await _messageService.CreateCampaignAsync(userId, request, cancellationToken);

        return campaign is null ? BadRequest(new { message = "Nao foi possivel criar a campanha." }) : Ok(campaign);
    }

    [HttpDelete("campaigns/{campaignId}")]
    public async Task<IActionResult> DeleteCampaign(string campaignId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var deleted = await _messageService.DeleteCampaignAsync(userId, campaignId, cancellationToken);

        return deleted ? NoContent() : NotFound(new { message = "Campanha nao encontrada." });
    }

    [HttpGet("conversations/{conversationId}")]
    public async Task<ActionResult<ConversationDetailResponse>> Conversation(string conversationId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var conversation = await _messageService.GetConversationAsync(conversationId, userId, cancellationToken);

        return conversation is null ? NotFound() : Ok(conversation);
    }

    [HttpPost("conversations")]
    public async Task<ActionResult<ConversationDetailResponse>> StartConversation(StartConversationRequest request, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var result = await _messageService.StartConversationAsync(userId, request, cancellationToken);

        return result.Conversation is null
            ? BadRequest(new { message = result.ErrorMessage ?? "Nao foi possivel iniciar a conversa." })
            : Ok(result.Conversation);
    }

    [HttpPost("conversations/{conversationId}/messages")]
    public async Task<ActionResult<MessageResponse>> SendMessage(string conversationId, SendMessageRequest request, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var message = await _messageService.SendMessageAsync(conversationId, userId, request, cancellationToken);

        return message is null ? BadRequest(new { message = "Nao foi possivel enviar a mensagem." }) : Ok(message);
    }

    [HttpDelete("conversations/{conversationId}/messages/{messageId}")]
    public async Task<IActionResult> DeleteMessage(string conversationId, string messageId, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var deleted = await _messageService.DeleteMessageAsync(conversationId, userId, messageId, cancellationToken);

        return deleted ? NoContent() : NotFound(new { message = "Mensagem nao encontrada." });
    }

    [HttpPost("conversations/{conversationId}/campaigns")]
    public async Task<ActionResult<MessageResponse>> SendCampaign(string conversationId, SendCampaignMessageRequest request, CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();

        if (userId is null)
        {
            return Unauthorized();
        }

        var message = await _messageService.SendCampaignAsync(conversationId, userId, request, cancellationToken);

        return message is null ? BadRequest(new { message = "Nao foi possivel enviar a campanha." }) : Ok(message);
    }

    private string? GetCurrentUserId()
    {
        return User.FindFirstValue(ClaimTypes.NameIdentifier);
    }
}
