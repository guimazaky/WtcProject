using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace wtc_api.Models;

public sealed class Conversation
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string? Id { get; set; }

    [BsonElement("participantIds")]
    public required List<string> ParticipantIds { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("lastReadAtByUserId")]
    public Dictionary<string, DateTime> LastReadAtByUserId { get; set; } = new();

    [BsonElement("lastViewedAtByUserId")]
    public Dictionary<string, DateTime> LastViewedAtByUserId { get; set; } = new();
}
