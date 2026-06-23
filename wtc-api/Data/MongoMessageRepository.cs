using MongoDB.Driver;
using wtc_api.Models;

namespace wtc_api.Data;

public sealed class MongoMessageRepository : IMessageRepository
{
    private readonly MongoDbContext _context;

    public MongoMessageRepository(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyCollection<ChatMessage>> ListForConversationAsync(string conversationId, CancellationToken cancellationToken)
    {
        return await _context.Messages
            .Find(message => message.ConversationId == conversationId)
            .SortBy(message => message.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<ChatMessage?> FindLastForConversationAsync(string conversationId, CancellationToken cancellationToken)
    {
        return await _context.Messages
            .Find(message => message.ConversationId == conversationId)
            .SortByDescending(message => message.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<IReadOnlyCollection<ChatMessage>> ListCampaignsForConversationsAsync(IReadOnlyCollection<string> conversationIds, CancellationToken cancellationToken)
    {
        return await _context.Messages
            .Find(message => conversationIds.Contains(message.ConversationId) && message.MessageType == "campaign")
            .SortByDescending(message => message.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<ChatMessage?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        return await _context.Messages.Find(message => message.Id == id).FirstOrDefaultAsync(cancellationToken);
    }

    public Task CreateAsync(ChatMessage message, CancellationToken cancellationToken)
    {
        return _context.Messages.InsertOneAsync(message, cancellationToken: cancellationToken);
    }

    public Task DeleteAsync(string id, CancellationToken cancellationToken)
    {
        return _context.Messages.DeleteOneAsync(message => message.Id == id, cancellationToken);
    }
}
