using wtc_api.Models;

namespace wtc_api.Data;

public sealed class InMemoryUserRepository : IUserRepository
{
    private static readonly Dictionary<string, User> UsersByEmail = new(StringComparer.OrdinalIgnoreCase);
    private static readonly object UsersLock = new();

    public Task<IReadOnlyCollection<User>> ListExceptAsync(string userId, CancellationToken cancellationToken)
    {
        lock (UsersLock)
        {
            return Task.FromResult<IReadOnlyCollection<User>>(
                UsersByEmail.Values.Where(user => user.Id != userId).ToList());
        }
    }

    public Task<User?> FindByEmailAsync(string email, CancellationToken cancellationToken)
    {
        lock (UsersLock)
        {
            UsersByEmail.TryGetValue(email, out var user);
            return Task.FromResult(user);
        }
    }

    public Task<User?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        lock (UsersLock)
        {
            return Task.FromResult(UsersByEmail.Values.FirstOrDefault(user => user.Id == id));
        }
    }

    public Task CreateAsync(User user, CancellationToken cancellationToken)
    {
        lock (UsersLock)
        {
            user.Id ??= Guid.NewGuid().ToString("N");
            UsersByEmail[user.Email] = user;
        }

        return Task.CompletedTask;
    }

    public Task UpdateAsync(User user, CancellationToken cancellationToken)
    {
        lock (UsersLock)
        {
            UsersByEmail[user.Email] = user;
        }

        return Task.CompletedTask;
    }

    public Task EnsureIndexesAsync(CancellationToken cancellationToken)
    {
        return Task.CompletedTask;
    }
}
