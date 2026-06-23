using MongoDB.Driver;
using wtc_api.Models;

namespace wtc_api.Data;

public sealed class MongoUserRepository : IUserRepository
{
    private readonly MongoDbContext _context;

    public MongoUserRepository(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyCollection<User>> ListExceptAsync(string userId, CancellationToken cancellationToken)
    {
        return await _context.Users.Find(user => user.Id != userId).ToListAsync(cancellationToken);
    }

    public async Task<User?> FindByEmailAsync(string email, CancellationToken cancellationToken)
    {
        return await _context.Users.Find(user => user.Email == email).FirstOrDefaultAsync(cancellationToken);
    }

    public async Task<User?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        return await _context.Users.Find(user => user.Id == id).FirstOrDefaultAsync(cancellationToken);
    }

    public Task CreateAsync(User user, CancellationToken cancellationToken)
    {
        return _context.Users.InsertOneAsync(user, cancellationToken: cancellationToken);
    }

    public Task UpdateAsync(User user, CancellationToken cancellationToken)
    {
        return _context.Users.ReplaceOneAsync(existingUser => existingUser.Id == user.Id, user, cancellationToken: cancellationToken);
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        var emailIndex = new CreateIndexModel<User>(
            Builders<User>.IndexKeys.Ascending(user => user.Email),
            new CreateIndexOptions { Unique = true });

        return _context.Users.Indexes.CreateOneAsync(emailIndex, cancellationToken: cancellationToken);
    }
}
