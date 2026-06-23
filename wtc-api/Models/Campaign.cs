using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace wtc_api.Models;

public sealed class Campaign
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("ownerId")]
    public required string OwnerId { get; set; }

    [BsonElement("title")]
    public required string Title { get; set; }

    [BsonElement("description")]
    public required string Description { get; set; }

    [BsonElement("category")]
    public required string Category { get; set; }

    [BsonElement("details")]
    public required string Details { get; set; }

    [BsonElement("url")]
    public string? Url { get; set; }

    [BsonElement("imageUrl")]
    public string? ImageUrl { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
