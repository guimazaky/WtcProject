using wtc_api.Contracts;
using wtc_api.Data;
using wtc_api.Models;

namespace wtc_api.Services;

public sealed class MessageService
{
    private readonly IConversationRepository _conversations;
    private readonly IMessageRepository _messages;
    private readonly IUserRepository _users;
    private readonly ICampaignRepository _campaigns;

    public MessageService(IConversationRepository conversations, IMessageRepository messages, IUserRepository users, ICampaignRepository campaigns)
    {
        _conversations = conversations;
        _messages = messages;
        _users = users;
        _campaigns = campaigns;
    }

    public async Task<IReadOnlyCollection<UserResponse>> ListAvailableUsersAsync(string currentUserId, CancellationToken cancellationToken)
    {
        var currentUser = await _users.FindByIdAsync(currentUserId, cancellationToken);
        var users = await _users.ListExceptAsync(currentUserId, cancellationToken);

        if (IsCliente(currentUser?.Role))
        {
            users = users.Where(user => IsOperador(user.Role)).ToList();
        }

        return users
            .OrderBy(user => user.Name)
            .Select(ToUserResponse)
            .ToList();
    }

    public async Task<IReadOnlyCollection<ConversationSummaryResponse>> ListConversationsAsync(string currentUserId, CancellationToken cancellationToken)
    {
        var conversations = await _conversations.ListForUserAsync(currentUserId, cancellationToken);
        var summaries = new List<ConversationSummaryResponse>();

        foreach (var conversation in conversations.OrderByDescending(conversation => GetLastAccessedAt(conversation, currentUserId)))
        {
            var conversationId = conversation.Id ?? string.Empty;
            var lastMessage = await _messages.FindLastForConversationAsync(conversationId, cancellationToken);
            var messages = await _messages.ListForConversationAsync(conversationId, cancellationToken);
            var unreadCount = CountUnreadMessages(conversation, messages, currentUserId);

            var participant = await GetOtherParticipantAsync(conversation, currentUserId, cancellationToken);

            if (participant is null)
            {
                continue;
            }

            summaries.Add(new ConversationSummaryResponse(
                conversation.Id ?? string.Empty,
                ToUserResponse(participant),
                lastMessage is null ? null : ToMessageResponse(lastMessage),
                conversation.UpdatedAt,
                unreadCount));
        }

        return summaries;
    }

    public async Task<ConversationDetailResponse?> GetConversationAsync(string conversationId, string currentUserId, CancellationToken cancellationToken)
    {
        var conversation = await _conversations.FindByIdAsync(conversationId, cancellationToken);

        if (conversation is null || !conversation.ParticipantIds.Contains(currentUserId))
        {
            return null;
        }

        var participant = await GetOtherParticipantAsync(conversation, currentUserId, cancellationToken);

        if (participant is null)
        {
            return null;
        }

        var messages = await _messages.ListForConversationAsync(conversationId, cancellationToken);
        await MarkConversationAsViewedAsync(conversation, messages, currentUserId, cancellationToken);

        return new ConversationDetailResponse(
            conversation.Id ?? string.Empty,
            ToUserResponse(participant),
            messages.Select(ToMessageResponse).ToList());
    }

    public async Task<StartConversationResult> StartConversationAsync(string currentUserId, StartConversationRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.RecipientId) || request.RecipientId == currentUserId)
        {
            return new StartConversationResult(null, "Selecione um usuario valido.");
        }

        var recipient = await _users.FindByIdAsync(request.RecipientId, cancellationToken);
        var currentUser = await _users.FindByIdAsync(currentUserId, cancellationToken);

        if (recipient is null || currentUser is null)
        {
            return new StartConversationResult(null, "Usuario nao encontrado.");
        }

        if (IsCliente(currentUser.Role) && !IsOperador(recipient.Role))
        {
            return new StartConversationResult(null, "Clientes so podem adicionar operadores.");
        }

        var conversation = await _conversations.FindBetweenUsersAsync(currentUserId, request.RecipientId, cancellationToken);

        if (conversation is null)
        {
            conversation = new Conversation
            {
                ParticipantIds = new List<string> { currentUserId, request.RecipientId },
            };

            await _conversations.CreateAsync(conversation, cancellationToken);
        }

        var detail = await GetConversationAsync(conversation.Id ?? string.Empty, currentUserId, cancellationToken);

        return detail is null
            ? new StartConversationResult(null, "Nao foi possivel abrir a conversa.")
            : new StartConversationResult(detail, null);
    }

    public async Task<MessageResponse?> SendMessageAsync(string conversationId, string currentUserId, SendMessageRequest request, CancellationToken cancellationToken)
    {
        var conversation = await _conversations.FindByIdAsync(conversationId, cancellationToken);
        var text = request.Text.Trim();

        if (conversation is null || !conversation.ParticipantIds.Contains(currentUserId) || string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        var message = await CreateMessageAsync(conversation, currentUserId, text, cancellationToken);

        return ToMessageResponse(message);
    }

    public async Task<MessageResponse?> SendCampaignAsync(string conversationId, string currentUserId, SendCampaignMessageRequest request, CancellationToken cancellationToken)
    {
        var conversation = await _conversations.FindByIdAsync(conversationId, cancellationToken);
        var savedCampaign = string.IsNullOrWhiteSpace(request.CampaignId)
            ? null
            : await _campaigns.FindByIdAsync(request.CampaignId, cancellationToken);
        var title = savedCampaign?.Title ?? request.Title?.Trim() ?? string.Empty;
        var description = savedCampaign?.Description ?? request.Description?.Trim() ?? string.Empty;
        var url = savedCampaign?.Url ?? (string.IsNullOrWhiteSpace(request.Url) ? null : request.Url.Trim());
        var imageUrl = savedCampaign?.ImageUrl ?? (string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim());

        if (conversation is null || !conversation.ParticipantIds.Contains(currentUserId) || string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(description))
        {
            return null;
        }

        if (savedCampaign is not null && savedCampaign.OwnerId != currentUserId)
        {
            return null;
        }

        var message = await CreateMessageAsync(
            conversation,
            currentUserId,
            description,
            cancellationToken,
            "campaign",
            title,
            description,
            savedCampaign?.Category ?? (string.IsNullOrWhiteSpace(request.Category) ? "Campanha" : request.Category.Trim()),
            savedCampaign?.Details ?? (string.IsNullOrWhiteSpace(request.Details) ? "Enviada por mensagem" : request.Details.Trim()),
            url,
            imageUrl);

        return ToMessageResponse(message);
    }

    public async Task<bool> DeleteMessageAsync(string conversationId, string currentUserId, string messageId, CancellationToken cancellationToken)
    {
        var conversation = await _conversations.FindByIdAsync(conversationId, cancellationToken);

        if (conversation is null || !conversation.ParticipantIds.Contains(currentUserId))
        {
            return false;
        }

        var message = await _messages.FindByIdAsync(messageId, cancellationToken);

        if (message is null || message.ConversationId != conversationId)
        {
            return false;
        }

        await _messages.DeleteAsync(messageId, cancellationToken);

        conversation.UpdatedAt = DateTime.UtcNow;
        await _conversations.UpdateAsync(conversation, cancellationToken);

        return true;
    }

    public async Task<IReadOnlyCollection<CampaignMessageResponse>> ListCampaignsAsync(string currentUserId, CancellationToken cancellationToken)
    {
        var currentUser = await _users.FindByIdAsync(currentUserId, cancellationToken);

        if (IsOperador(currentUser?.Role))
        {
            var savedCampaigns = await _campaigns.ListForOwnerAsync(currentUserId, cancellationToken);

            return savedCampaigns
                .Select(campaign => new CampaignMessageResponse(
                    campaign.Id ?? string.Empty,
                    string.Empty,
                    ToUserResponse(currentUser!),
                    campaign.Title,
                    campaign.Description,
                    campaign.Category,
                    campaign.Details,
                    campaign.Url,
                    campaign.ImageUrl,
                    campaign.CreatedAt))
                .ToList();
        }

        var conversations = await _conversations.ListForUserAsync(currentUserId, cancellationToken);
        var conversationIds = conversations.Select(conversation => conversation.Id ?? string.Empty).Where(id => id.Length > 0).ToList();
        var messages = await _messages.ListCampaignsForConversationsAsync(conversationIds, cancellationToken);
        var campaigns = new List<CampaignMessageResponse>();

        foreach (var message in messages)
        {
            var sender = await _users.FindByIdAsync(message.SenderId, cancellationToken);

            if (sender is null)
            {
                continue;
            }

            campaigns.Add(new CampaignMessageResponse(
                message.Id ?? string.Empty,
                message.ConversationId,
                ToUserResponse(sender),
                message.CampaignTitle ?? "Campanha",
                message.CampaignDescription ?? message.Text,
                message.CampaignCategory ?? "Campanha",
                message.CampaignDetails ?? "Enviada por mensagem",
                message.CampaignUrl,
                message.CampaignImageUrl,
                message.CreatedAt));
        }

        return campaigns;
    }

    public async Task<CampaignMessageResponse?> CreateCampaignAsync(string currentUserId, CreateCampaignRequest request, CancellationToken cancellationToken)
    {
        var currentUser = await _users.FindByIdAsync(currentUserId, cancellationToken);

        if (currentUser is null || !IsOperador(currentUser.Role))
        {
            return null;
        }

        var campaign = new Campaign
        {
            OwnerId = currentUserId,
            Title = request.Title.Trim(),
            Description = request.Description.Trim(),
            Category = string.IsNullOrWhiteSpace(request.Category) ? "Campanha" : request.Category.Trim(),
            Details = string.IsNullOrWhiteSpace(request.Details) ? "Criada pelo operador" : request.Details.Trim(),
            Url = string.IsNullOrWhiteSpace(request.Url) ? null : request.Url.Trim(),
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        if (string.IsNullOrWhiteSpace(campaign.Title) || string.IsNullOrWhiteSpace(campaign.Description))
        {
            return null;
        }

        await _campaigns.CreateAsync(campaign, cancellationToken);

        return new CampaignMessageResponse(
            campaign.Id ?? string.Empty,
            string.Empty,
            ToUserResponse(currentUser),
            campaign.Title,
            campaign.Description,
            campaign.Category,
            campaign.Details,
            campaign.Url,
            campaign.ImageUrl,
            campaign.CreatedAt);
    }

    public async Task<bool> DeleteCampaignAsync(string currentUserId, string campaignId, CancellationToken cancellationToken)
    {
        var currentUser = await _users.FindByIdAsync(currentUserId, cancellationToken);

        if (currentUser is null || !IsOperador(currentUser.Role))
        {
            return false;
        }

        var campaign = await _campaigns.FindByIdAsync(campaignId, cancellationToken);

        if (campaign is null || campaign.OwnerId != currentUserId)
        {
            return false;
        }

        await _campaigns.DeleteAsync(campaignId, cancellationToken);

        return true;
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        return _conversations.EnsureIndexesAsync(cancellationToken);
    }

    private async Task<ChatMessage> CreateMessageAsync(
        Conversation conversation,
        string currentUserId,
        string text,
        CancellationToken cancellationToken,
        string messageType = "text",
        string? campaignTitle = null,
        string? campaignDescription = null,
        string? campaignCategory = null,
        string? campaignDetails = null,
        string? campaignUrl = null,
        string? campaignImageUrl = null)
    {
        var message = new ChatMessage
        {
            ConversationId = conversation.Id ?? string.Empty,
            SenderId = currentUserId,
            Text = text,
            MessageType = messageType,
            CampaignTitle = campaignTitle,
            CampaignDescription = campaignDescription,
            CampaignCategory = campaignCategory,
            CampaignDetails = campaignDetails,
            CampaignUrl = campaignUrl,
            CampaignImageUrl = campaignImageUrl,
            CreatedAt = DateTime.UtcNow
        };

        await _messages.CreateAsync(message, cancellationToken);

        conversation.UpdatedAt = message.CreatedAt;
        conversation.LastViewedAtByUserId ??= new Dictionary<string, DateTime>();
        conversation.LastViewedAtByUserId[currentUserId] = message.CreatedAt;
        await _conversations.UpdateAsync(conversation, cancellationToken);

        return message;
    }

    private async Task MarkConversationAsViewedAsync(
        Conversation conversation,
        IReadOnlyCollection<ChatMessage> messages,
        string currentUserId,
        CancellationToken cancellationToken)
    {
        conversation.LastViewedAtByUserId ??= new Dictionary<string, DateTime>();
        conversation.LastViewedAtByUserId[currentUserId] = DateTime.UtcNow;

        var lastReceivedMessage = messages
            .Where(message => message.SenderId != currentUserId)
            .OrderByDescending(message => message.CreatedAt)
            .FirstOrDefault();

        if (lastReceivedMessage is not null)
        {
            conversation.LastReadAtByUserId ??= new Dictionary<string, DateTime>();
            conversation.LastReadAtByUserId[currentUserId] = lastReceivedMessage.CreatedAt;
        }

        await _conversations.UpdateAsync(conversation, cancellationToken);
    }

    private static int CountUnreadMessages(
        Conversation conversation,
        IReadOnlyCollection<ChatMessage> messages,
        string currentUserId)
    {
        var lastReadAt = conversation.LastReadAtByUserId is not null
            && conversation.LastReadAtByUserId.TryGetValue(currentUserId, out var readAt)
                ? readAt
                : DateTime.MinValue;

        return messages.Count(message => message.SenderId != currentUserId && message.CreatedAt > lastReadAt);
    }

    private static DateTime GetLastAccessedAt(Conversation conversation, string currentUserId)
    {
        if (conversation.LastViewedAtByUserId is not null
            && conversation.LastViewedAtByUserId.TryGetValue(currentUserId, out var viewedAt))
        {
            return viewedAt;
        }

        return conversation.UpdatedAt;
    }

    private async Task<User?> GetOtherParticipantAsync(Conversation conversation, string currentUserId, CancellationToken cancellationToken)
    {
        var participantId = conversation.ParticipantIds.FirstOrDefault(id => id != currentUserId);

        return string.IsNullOrWhiteSpace(participantId)
            ? null
            : await _users.FindByIdAsync(participantId, cancellationToken);
    }

    private static MessageResponse ToMessageResponse(ChatMessage message)
    {
        return new MessageResponse(
            message.Id ?? string.Empty,
            message.ConversationId,
            message.SenderId,
            message.Text,
            message.MessageType,
            message.CampaignTitle,
            message.CampaignDescription,
            message.CampaignCategory,
            message.CampaignDetails,
            message.CampaignUrl,
            message.CampaignImageUrl,
            message.CreatedAt);
    }

    private static UserResponse ToUserResponse(User user)
    {
        return new UserResponse(user.Id ?? string.Empty, user.Name, user.Phone, user.Email, user.Role);
    }

    private static bool IsCliente(string? role)
    {
        return string.Equals(role, UserRole.Cliente, StringComparison.OrdinalIgnoreCase)
            || string.Equals(role, "client", StringComparison.OrdinalIgnoreCase)
            || string.Equals(role, "user", StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsOperador(string? role)
    {
        return string.Equals(role, UserRole.Operador, StringComparison.OrdinalIgnoreCase)
            || string.Equals(role, "operator", StringComparison.OrdinalIgnoreCase);
    }
}

public sealed record StartConversationResult(
    ConversationDetailResponse? Conversation,
    string? ErrorMessage);
