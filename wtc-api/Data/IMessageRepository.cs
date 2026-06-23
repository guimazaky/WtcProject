using wtc_api.Models;

namespace wtc_api.Data;

public interface IMessageRepository
{
    Task<IReadOnlyCollection<ChatMessage>> ListForConversationAsync(string conversationId, CancellationToken cancellationToken);

    Task<ChatMessage?> FindLastForConversationAsync(string conversationId, CancellationToken cancellationToken);

    Task<IReadOnlyCollection<ChatMessage>> ListCampaignsForConversationsAsync(IReadOnlyCollection<string> conversationIds, CancellationToken cancellationToken);

    Task<ChatMessage?> FindByIdAsync(string id, CancellationToken cancellationToken);

    Task CreateAsync(ChatMessage message, CancellationToken cancellationToken);

    Task DeleteAsync(string id, CancellationToken cancellationToken);
}
