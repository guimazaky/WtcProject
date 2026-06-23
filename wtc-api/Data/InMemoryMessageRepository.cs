using wtc_api.Models;

namespace wtc_api.Data;

public sealed class InMemoryMessageRepository : IMessageRepository
{
    private static readonly List<ChatMessage> Messages = new();
    private static readonly object MessagesLock = new();

    public Task<IReadOnlyCollection<ChatMessage>> ListForConversationAsync(string conversationId, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            return Task.FromResult<IReadOnlyCollection<ChatMessage>>(
                Messages
                    .Where(message => message.ConversationId == conversationId)
                    .OrderBy(message => message.CreatedAt)
                    .ToList());
        }
    }

    public Task<ChatMessage?> FindLastForConversationAsync(string conversationId, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            return Task.FromResult(
                Messages
                    .Where(message => message.ConversationId == conversationId)
                    .OrderByDescending(message => message.CreatedAt)
                    .FirstOrDefault());
        }
    }

    public Task<IReadOnlyCollection<ChatMessage>> ListCampaignsForConversationsAsync(IReadOnlyCollection<string> conversationIds, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            return Task.FromResult<IReadOnlyCollection<ChatMessage>>(
                Messages
                    .Where(message => conversationIds.Contains(message.ConversationId) && message.MessageType == "campaign")
                    .OrderByDescending(message => message.CreatedAt)
                    .ToList());
        }
    }

    public Task<ChatMessage?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            return Task.FromResult(Messages.FirstOrDefault(message => message.Id == id));
        }
    }

    public Task CreateAsync(ChatMessage message, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            message.Id ??= Guid.NewGuid().ToString("N");
            Messages.Add(message);
        }

        return Task.CompletedTask;
    }

    public Task DeleteAsync(string id, CancellationToken cancellationToken)
    {
        lock (MessagesLock)
        {
            Messages.RemoveAll(message => message.Id == id);
        }

        return Task.CompletedTask;
    }
}
