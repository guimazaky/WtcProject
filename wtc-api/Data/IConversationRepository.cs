using wtc_api.Models;

namespace wtc_api.Data;

public interface IConversationRepository
{
    Task<IReadOnlyCollection<Conversation>> ListForUserAsync(string userId, CancellationToken cancellationToken);

    Task<Conversation?> FindByIdAsync(string id, CancellationToken cancellationToken);

    Task<Conversation?> FindBetweenUsersAsync(string firstUserId, string secondUserId, CancellationToken cancellationToken);

    Task CreateAsync(Conversation conversation, CancellationToken cancellationToken);

    Task UpdateAsync(Conversation conversation, CancellationToken cancellationToken);

    Task EnsureIndexesAsync(CancellationToken cancellationToken);
}
