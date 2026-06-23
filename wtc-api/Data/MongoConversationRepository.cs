using MongoDB.Driver;
using wtc_api.Models;

namespace wtc_api.Data;

public sealed class MongoConversationRepository : IConversationRepository
{
    private readonly MongoDbContext _context;

    public MongoConversationRepository(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyCollection<Conversation>> ListForUserAsync(string userId, CancellationToken cancellationToken)
    {
        return await _context.Conversations
            .Find(conversation => conversation.ParticipantIds.Contains(userId))
            .SortByDescending(conversation => conversation.UpdatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Conversation?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        return await _context.Conversations.Find(conversation => conversation.Id == id).FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<Conversation?> FindBetweenUsersAsync(string firstUserId, string secondUserId, CancellationToken cancellationToken)
    {
        return await _context.Conversations
            .Find(conversation => conversation.ParticipantIds.Contains(firstUserId) && conversation.ParticipantIds.Contains(secondUserId))
            .FirstOrDefaultAsync(cancellationToken);
    }

    public Task CreateAsync(Conversation conversation, CancellationToken cancellationToken)
    {
        return _context.Conversations.InsertOneAsync(conversation, cancellationToken: cancellationToken);
    }

    public Task UpdateAsync(Conversation conversation, CancellationToken cancellationToken)
    {
        return _context.Conversations.ReplaceOneAsync(existing => existing.Id == conversation.Id, conversation, cancellationToken: cancellationToken);
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        var participantIndex = new CreateIndexModel<Conversation>(
            Builders<Conversation>.IndexKeys.Ascending(conversation => conversation.ParticipantIds));

        return _context.Conversations.Indexes.CreateOneAsync(participantIndex, cancellationToken: cancellationToken);
    }
}
