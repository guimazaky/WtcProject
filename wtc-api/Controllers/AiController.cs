using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using wtc_api.Contracts;
using wtc_api.Services;

namespace wtc_api.Controllers;

[ApiController]
[Authorize(Roles = "operador")]
[Route("api/ai")]
public sealed class AiController : ControllerBase
{
    private readonly AiCampaignService _aiCampaignService;

    public AiController(AiCampaignService aiCampaignService)
    {
        _aiCampaignService = aiCampaignService;
    }

    [HttpPost("campaign-draft")]
    public async Task<ActionResult<CampaignDraftResponse>> GenerateCampaignDraft(
        GenerateCampaignDraftRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var draft = await _aiCampaignService.GenerateCampaignDraftAsync(request.Prompt, cancellationToken);

            return Ok(draft);
        }
        catch (InvalidOperationException error)
        {
            return BadRequest(new { message = error.Message });
        }
    }
}
