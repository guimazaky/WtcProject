using System.ComponentModel.DataAnnotations;

namespace wtc_api.Contracts;

public sealed record StartConversationRequest(
    [Required] string RecipientId);

public sealed record SendMessageRequest(
    [Required, MinLength(1), MaxLength(2000)] string Text);

public sealed record SendCampaignMessageRequest(
    string? CampaignId,
    [MaxLength(120)] string? Title,
    [MaxLength(240)] string? Description,
    [MaxLength(80)] string? Category,
    [MaxLength(160)] string? Details,
    [MaxLength(400)] string? Url,
    [MaxLength(1000)] string? ImageUrl);

public sealed record CreateCampaignRequest(
    [Required, MaxLength(120)] string Title,
    [Required, MaxLength(240)] string Description,
    [MaxLength(80)] string? Category,
    [MaxLength(160)] string? Details,
    [MaxLength(400)] string? Url,
    [MaxLength(1000)] string? ImageUrl);

public sealed record ConversationSummaryResponse(
    string Id,
    UserResponse Participant,
    MessageResponse? LastMessage,
    DateTime UpdatedAt,
    int UnreadCount);

public sealed record ConversationDetailResponse(
    string Id,
    UserResponse Participant,
    IReadOnlyCollection<MessageResponse> Messages);

public sealed record MessageResponse(
    string Id,
    string ConversationId,
    string SenderId,
    string Text,
    string MessageType,
    string? CampaignTitle,
    string? CampaignDescription,
    string? CampaignCategory,
    string? CampaignDetails,
    string? CampaignUrl,
    string? CampaignImageUrl,
    DateTime CreatedAt);

public sealed record CampaignMessageResponse(
    string Id,
    string ConversationId,
    UserResponse Sender,
    string Title,
    string Description,
    string Category,
    string Details,
    string? Url,
    string? ImageUrl,
    DateTime CreatedAt);
