using MongoDB.Driver;
using wtc_api.Models;

namespace wtc_api.Data;

public sealed class MongoCampaignRepository : ICampaignRepository
{
    private readonly MongoDbContext _context;

    public MongoCampaignRepository(MongoDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyCollection<Campaign>> ListForOwnerAsync(string ownerId, CancellationToken cancellationToken)
    {
        return await _context.Campaigns
            .Find(campaign => campaign.OwnerId == ownerId)
            .SortByDescending(campaign => campaign.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<Campaign?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        return await _context.Campaigns.Find(campaign => campaign.Id == id).FirstOrDefaultAsync(cancellationToken);
    }

    public Task CreateAsync(Campaign campaign, CancellationToken cancellationToken)
    {
        return _context.Campaigns.InsertOneAsync(campaign, cancellationToken: cancellationToken);
    }

    public Task DeleteAsync(string id, CancellationToken cancellationToken)
    {
        return _context.Campaigns.DeleteOneAsync(campaign => campaign.Id == id, cancellationToken);
    }
}
