using wtc_api.Models;

namespace wtc_api.Data;

public interface ICampaignRepository
{
    Task<IReadOnlyCollection<Campaign>> ListForOwnerAsync(string ownerId, CancellationToken cancellationToken);

    Task<Campaign?> FindByIdAsync(string id, CancellationToken cancellationToken);

    Task CreateAsync(Campaign campaign, CancellationToken cancellationToken);

    Task DeleteAsync(string id, CancellationToken cancellationToken);
}
