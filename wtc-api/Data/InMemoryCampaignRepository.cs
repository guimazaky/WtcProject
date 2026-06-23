using wtc_api.Models;

namespace wtc_api.Data;

public sealed class InMemoryCampaignRepository : ICampaignRepository
{
    private static readonly Dictionary<string, Campaign> Campaigns = new();
    private static readonly object CampaignsLock = new();

    public Task<IReadOnlyCollection<Campaign>> ListForOwnerAsync(string ownerId, CancellationToken cancellationToken)
    {
        lock (CampaignsLock)
        {
            return Task.FromResult<IReadOnlyCollection<Campaign>>(
                Campaigns.Values
                    .Where(campaign => campaign.OwnerId == ownerId)
                    .OrderByDescending(campaign => campaign.CreatedAt)
                    .ToList());
        }
    }

    public Task<Campaign?> FindByIdAsync(string id, CancellationToken cancellationToken)
    {
        lock (CampaignsLock)
        {
            Campaigns.TryGetValue(id, out var campaign);
            return Task.FromResult(campaign);
        }
    }

    public Task CreateAsync(Campaign campaign, CancellationToken cancellationToken)
    {
        lock (CampaignsLock)
        {
            campaign.Id ??= Guid.NewGuid().ToString("N");
            Campaigns[campaign.Id] = campaign;
        }

        return Task.CompletedTask;
    }

    public Task DeleteAsync(string id, CancellationToken cancellationToken)
    {
        lock (CampaignsLock)
        {
            Campaigns.Remove(id);
        }

        return Task.CompletedTask;
    }
}
