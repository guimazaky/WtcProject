using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace wtc_api.Models;

public sealed class ChatMessage
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("conversationId")]
    public required string ConversationId { get; set; }

    [BsonElement("senderId")]
    public required string SenderId { get; set; }

    [BsonElement("text")]
    public required string Text { get; set; }

    [BsonElement("messageType")]
    public string MessageType { get; set; } = "text";

    [BsonElement("campaignTitle")]
    public string? CampaignTitle { get; set; }

    [BsonElement("campaignDescription")]
    public string? CampaignDescription { get; set; }

    [BsonElement("campaignCategory")]
    public string? CampaignCategory { get; set; }

    [BsonElement("campaignDetails")]
    public string? CampaignDetails { get; set; }

    [BsonElement("campaignUrl")]
    public string? CampaignUrl { get; set; }

    [BsonElement("campaignImageUrl")]
    public string? CampaignImageUrl { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
