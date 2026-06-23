using Microsoft.Extensions.Options;
using MongoDB.Driver;
using wtc_api.Models;
using wtc_api.Options;

namespace wtc_api.Data;

public sealed class MongoDbContext
{
    public MongoDbContext(IOptions<MongoDbOptions> options)
    {
        var client = new MongoClient(options.Value.ConnectionString);
        var database = client.GetDatabase(options.Value.DatabaseName);

        Users = database.GetCollection<User>("users");
        Conversations = database.GetCollection<Conversation>("conversations");
        Messages = database.GetCollection<ChatMessage>("messages");
        Campaigns = database.GetCollection<Campaign>("campaigns");
    }

    public IMongoCollection<User> Users { get; }

    public IMongoCollection<Conversation> Conversations { get; }

    public IMongoCollection<ChatMessage> Messages { get; }

    public IMongoCollection<Campaign> Campaigns { get; }
}
