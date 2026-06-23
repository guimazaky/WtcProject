using wtc_api.Models;

namespace wtc_api.Data;

public sealed class InMemoryConversationRepository : IConversationRepository
{
    private static readonly Dictionary<string, Conversation> Conversations = new();
    private static readonly object ConversationsLock = new();

    public Task<IReadOnlyCollection<Conversation>> ListForUserAsync(string userId, CancellationToken cancellationToken)
    {
        lock (ConversationsLock)
        {
            return Task.FromResult<IReadOnlyCollection<Conversation>>(
                Conversations.Values
                    .Where(conversation => conversation.ParticipantIds.Contains(userId))
                    .OrderByDescending(conversation => conversation.UpdatedAt)
                    .ToList());
        }
    }

    public Task<Conversation?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        lock (ConversationsLock)
        {
            Conversations.TryGetValue(id, out var conversation);
            return Task.FromResult(conversation);
        }
    }

    public Task<Conversation?> FindBetweenUsersAsync(string firstUserId, string secondUserId, CancellationToken cancellationToken)
    {
        lock (ConversationsLock)
        {
            var conversation = Conversations.Values.FirstOrDefault(item =>
                item.ParticipantIds.Contains(firstUserId) && item.ParticipantIds.Contains(secondUserId));

            return Task.FromResult(conversation);
        }
    }

    public Task CreateAsync(Conversation conversation, CancellationToken cancellationToken)
    {
        lock (ConversationsLock)
        {
            conversation.Id ??= Guid.NewGuid().ToString("N");
            Conversations[conversation.Id] = conversation;
        }

        return Task.CompletedTask;
    }

    public Task UpdateAsync(Conversation conversation, CancellationToken cancellationToken)
    {
        lock (ConversationsLock)
        {
            if (conversation.Id is not null)
            {
                Conversations[conversation.Id] = conversation;
            }
        }

        return Task.CompletedTask;
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        return Task.CompletedTask;
    }
}
