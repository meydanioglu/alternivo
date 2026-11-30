using Discovery.Application.Abstractions;
using Discovery.Domain;
using Microsoft.EntityFrameworkCore;

namespace Discovery.Application.Mcp;

/// <summary>An approved maker-submitted MCP server, shown in the /mcp directory next to the curated entries.</summary>
public sealed record McpListingDto(
    string Slug,
    string Name,
    string ShortDescription,
    string? Description,
    string? WebsiteUrl,
    string? LogoUrl,
    string McpDetails,
    DateTimeOffset? ApprovedAt);

public sealed class McpListingService(IAppDbContext db)
{
    public async Task<IReadOnlyList<McpListingDto>> ListAsync(CancellationToken ct)
    {
        var rows = await (
            from s in db.Submissions.AsNoTracking()
            where s.McpDetails != null && s.Status == SubmissionStatus.Approved && s.BadgeHiddenAt == null && s.CreatedApplicationId != null
            join a in db.Applications.AsNoTracking() on s.CreatedApplicationId equals a.Id
            where a.Status == PublicationStatus.Published && a.DeletedAt == null
            orderby s.ModeratedAt
            select new McpListingDto(a.Slug, a.Name, a.ShortDescription, a.Description, a.WebsiteUrl, a.LogoUrl, s.McpDetails!, s.ModeratedAt)
        ).ToListAsync(ct);
        return rows;
    }
}
