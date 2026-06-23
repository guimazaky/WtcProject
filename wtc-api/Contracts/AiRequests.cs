using System.ComponentModel.DataAnnotations;

namespace wtc_api.Contracts;

public sealed record GenerateCampaignDraftRequest(
    [Required, MinLength(10), MaxLength(2000)] string Prompt);

public sealed record CampaignDraftResponse(
    string Title,
    string Description,
    string Category,
    string Details,
    string Url,
    string ImageUrl);
