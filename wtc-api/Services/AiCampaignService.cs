using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using wtc_api.Contracts;

namespace wtc_api.Services;

public sealed class AiCampaignService
{
    private const string DefaultModel = "gpt-4o-mini";
    private static readonly JsonSerializerOptions SerializerOptions = new(JsonSerializerDefaults.Web);
    private readonly IConfiguration _configuration;
    private readonly HttpClient _httpClient;
    private readonly ILogger<AiCampaignService> _logger;

    public AiCampaignService(
        HttpClient httpClient,
        IConfiguration configuration,
        ILogger<AiCampaignService> logger)
    {
        _httpClient = httpClient;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<CampaignDraftResponse> GenerateCampaignDraftAsync(string prompt, CancellationToken cancellationToken)
    {
        var provider = _configuration["AI_PROVIDER"]
            ?? Environment.GetEnvironmentVariable("AI_PROVIDER")
            ?? "demo";

        if (provider.Equals("demo", StringComparison.OrdinalIgnoreCase))
        {
            return GenerateDemoDraft(prompt);
        }

        var apiKey = _configuration["OpenAI:ApiKey"] ?? Environment.GetEnvironmentVariable("OPENAI_API_KEY");

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException("Configure a chave OPENAI_API_KEY no backend.");
        }

        var model = _configuration["OpenAI:Model"]
            ?? Environment.GetEnvironmentVariable("OPENAI_MODEL")
            ?? DefaultModel;

        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.openai.com/v1/responses");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Content = JsonContent(CreateOpenAiRequest(model, prompt.Trim()));

        using var response = await _httpClient.SendAsync(request, cancellationToken);
        var responseBody = await response.Content.ReadAsStringAsync(cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            _logger.LogWarning(
                "OpenAI campaign draft request failed with status {StatusCode}: {ResponseBody}",
                (int)response.StatusCode,
                responseBody);
            throw new InvalidOperationException(GetOpenAiErrorMessage((int)response.StatusCode, responseBody));
        }

        var outputText = ExtractOutputText(responseBody);
        var draft = JsonSerializer.Deserialize<CampaignDraftResponse>(outputText, SerializerOptions)
            ?? throw new InvalidOperationException("A IA retornou uma campanha vazia.");

        return NormalizeDraft(draft);
    }

    private static CampaignDraftResponse GenerateDemoDraft(string prompt)
    {
        var cleanPrompt = prompt.Trim();
        var lowerPrompt = cleanPrompt.ToLowerInvariant();
        var category = ResolveDemoCategory(lowerPrompt);
        var theme = ResolveDemoTheme(cleanPrompt);
        var capacity = ResolveDemoCapacity(cleanPrompt);
        var url = ResolveDemoUrl(cleanPrompt);
        var title = category == "Campanha"
            ? "Experiencia WTC Sob Medida"
            : $"{category} WTC";
        var capacityText = string.IsNullOrWhiteSpace(capacity)
            ? "estrutura flexivel"
            : $"capacidade para {capacity}";
        var description = $"Uma proposta personalizada com {capacityText}, ambiente premium e atendimento WTC do planejamento a execucao.";
        var details = string.IsNullOrWhiteSpace(theme)
            ? "Criada em modo demo para revisao do operador"
            : $"Tema: {theme} | Criada em modo demo";

        return NormalizeDraft(new CampaignDraftResponse(
            title,
            description,
            category,
            details,
            url,
            string.Empty));
    }

    private static string ResolveDemoCategory(string lowerPrompt)
    {
        if (lowerPrompt.Contains("corporativo") || lowerPrompt.Contains("empresa"))
        {
            return "Evento corporativo";
        }

        if (lowerPrompt.Contains("congresso") || lowerPrompt.Contains("palestra"))
        {
            return "Congresso";
        }

        if (lowerPrompt.Contains("treinamento") || lowerPrompt.Contains("workshop"))
        {
            return "Treinamento";
        }

        if (lowerPrompt.Contains("sala") || lowerPrompt.Contains("reuniao"))
        {
            return "Salas WTC";
        }

        return "Campanha";
    }

    private static string ResolveDemoTheme(string prompt)
    {
        var markers = new[] { "tema ", "tema:", "sobre " };

        foreach (var marker in markers)
        {
            var index = prompt.IndexOf(marker, StringComparison.OrdinalIgnoreCase);

            if (index < 0)
            {
                continue;
            }

            var theme = prompt[(index + marker.Length)..].Trim();
            var commaIndex = theme.IndexOfAny(new[] { ',', '.', ';' });

            if (commaIndex >= 0)
            {
                theme = theme[..commaIndex];
            }

            return TrimTo(theme, 70);
        }

        return string.Empty;
    }

    private static string ResolveDemoCapacity(string prompt)
    {
        var match = System.Text.RegularExpressions.Regex.Match(
            prompt,
            @"\b\d{2,5}\s*(pessoas|participantes|convidados)?\b",
            System.Text.RegularExpressions.RegexOptions.IgnoreCase);

        return match.Success ? match.Value.Trim() : string.Empty;
    }

    private static string ResolveDemoUrl(string prompt)
    {
        var match = System.Text.RegularExpressions.Regex.Match(
            prompt,
            @"https?:\/\/[^\s,;]+",
            System.Text.RegularExpressions.RegexOptions.IgnoreCase);

        return match.Success ? TrimTo(match.Value.TrimEnd('.', ')', ']'), 400) : string.Empty;
    }

    private static object CreateOpenAiRequest(string model, string prompt)
    {
        return new
        {
            model,
            input = new object[]
            {
                new
                {
                    role = "system",
                    content = "Voce gera rascunhos de campanhas comerciais para operadores da WTC. Retorne campanhas claras, profissionais e prontas para revisao humana. Nao invente links. Se nao houver URL ou imagem, use string vazia."
                },
                new
                {
                    role = "user",
                    content = prompt
                }
            },
            text = new
            {
                format = new
                {
                    type = "json_schema",
                    name = "campaign_draft",
                    strict = true,
                    schema = new
                    {
                        type = "object",
                        additionalProperties = false,
                        required = new[] { "title", "description", "category", "details", "url", "imageUrl" },
                        properties = new
                        {
                            title = new { type = "string" },
                            description = new { type = "string" },
                            category = new { type = "string" },
                            details = new { type = "string" },
                            url = new { type = "string" },
                            imageUrl = new { type = "string" }
                        }
                    }
                }
            }
        };
    }

    private static StringContent JsonContent(object value)
    {
        return new StringContent(
            JsonSerializer.Serialize(value, SerializerOptions),
            Encoding.UTF8,
            "application/json");
    }

    private static string ExtractOutputText(string responseBody)
    {
        using var document = JsonDocument.Parse(responseBody);

        if (!document.RootElement.TryGetProperty("output", out var output) || output.ValueKind != JsonValueKind.Array)
        {
            throw new InvalidOperationException("A IA retornou uma resposta incompleta.");
        }

        foreach (var item in output.EnumerateArray())
        {
            if (!item.TryGetProperty("content", out var content) || content.ValueKind != JsonValueKind.Array)
            {
                continue;
            }

            foreach (var contentItem in content.EnumerateArray())
            {
                if (contentItem.TryGetProperty("text", out var text) && text.ValueKind == JsonValueKind.String)
                {
                    return text.GetString() ?? string.Empty;
                }
            }
        }

        throw new InvalidOperationException("A IA nao retornou texto para a campanha.");
    }

    private static string GetOpenAiErrorMessage(int statusCode, string responseBody)
    {
        var openAiMessage = TryReadOpenAiErrorMessage(responseBody);

        if (statusCode is 401 or 403)
        {
            return "A chave da OpenAI esta invalida ou sem permissao.";
        }

        if (statusCode == 429)
        {
            return "A conta da OpenAI esta sem limite, credito ou permissao para gerar agora.";
        }

        if (statusCode == 400 && openAiMessage.Contains("model", StringComparison.OrdinalIgnoreCase))
        {
            return "O modelo configurado para IA nao esta disponivel nessa chave.";
        }

        if (statusCode == 400 && openAiMessage.Contains("schema", StringComparison.OrdinalIgnoreCase))
        {
            return "O formato pedido para a IA precisa ser ajustado.";
        }

        return string.IsNullOrWhiteSpace(openAiMessage)
            ? "Nao foi possivel gerar a campanha agora."
            : openAiMessage;
    }

    private static string TryReadOpenAiErrorMessage(string responseBody)
    {
        try
        {
            using var document = JsonDocument.Parse(responseBody);

            if (document.RootElement.TryGetProperty("error", out var error)
                && error.TryGetProperty("message", out var message)
                && message.ValueKind == JsonValueKind.String)
            {
                return message.GetString() ?? string.Empty;
            }
        }
        catch (JsonException)
        {
            return string.Empty;
        }

        return string.Empty;
    }

    private static CampaignDraftResponse NormalizeDraft(CampaignDraftResponse draft)
    {
        var title = TrimTo(draft.Title, 120);
        var description = TrimTo(draft.Description, 240);
        var category = string.IsNullOrWhiteSpace(draft.Category) ? "Campanha" : TrimTo(draft.Category, 80);
        var details = string.IsNullOrWhiteSpace(draft.Details) ? "Criada com IA" : TrimTo(draft.Details, 160);

        if (string.IsNullOrWhiteSpace(title) || string.IsNullOrWhiteSpace(description))
        {
            throw new InvalidOperationException("A IA retornou uma campanha incompleta.");
        }

        return new CampaignDraftResponse(
            title,
            description,
            category,
            details,
            TrimTo(draft.Url, 400),
            TrimTo(draft.ImageUrl, 1000));
    }

    private static string TrimTo(string? value, int maxLength)
    {
        var trimmed = value?.Trim() ?? string.Empty;

        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength];
    }
}
