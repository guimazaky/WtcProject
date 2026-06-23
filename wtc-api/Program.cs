using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.IdentityModel.Tokens;
using wtc_api.Data;
using wtc_api.Options;
using wtc_api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Logging.ClearProviders();
builder.Logging.AddConsole();

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services
    .AddDataProtection()
    .PersistKeysToFileSystem(new DirectoryInfo(Path.Combine(builder.Environment.ContentRootPath, ".data-protection-keys")));
builder.Services.Configure<MongoDbOptions>(builder.Configuration.GetSection(MongoDbOptions.SectionName));
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.AddSingleton<PasswordHasher>();
builder.Services.AddSingleton<JwtTokenService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MessageService>();
builder.Services.AddHttpClient<AiCampaignService>();

if (builder.Configuration.GetValue<bool>("UseInMemoryAuth"))
{
    builder.Services.AddSingleton<IUserRepository, InMemoryUserRepository>();
    builder.Services.AddSingleton<IConversationRepository, InMemoryConversationRepository>();
    builder.Services.AddSingleton<IMessageRepository, InMemoryMessageRepository>();
    builder.Services.AddSingleton<ICampaignRepository, InMemoryCampaignRepository>();
}
else
{
    builder.Services.AddSingleton<MongoDbContext>();
    builder.Services.AddScoped<IUserRepository, MongoUserRepository>();
    builder.Services.AddScoped<IConversationRepository, MongoConversationRepository>();
    builder.Services.AddScoped<IMessageRepository, MongoMessageRepository>();
    builder.Services.AddScoped<ICampaignRepository, MongoCampaignRepository>();
}

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("Configuracao Jwt ausente.");
var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Secret));

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = signingKey
        };
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Operador", policy => policy.RequireRole("operador"));
    options.AddPolicy("Cliente", policy => policy.RequireRole("cliente"));
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

using (var scope = app.Services.CreateScope())
{
    var users = scope.ServiceProvider.GetRequiredService<IUserRepository>();
    var messages = scope.ServiceProvider.GetRequiredService<MessageService>();
    await users.EnsureIndexesAsync(CancellationToken.None);
    await messages.EnsureIndexesAsync(CancellationToken.None);
}

app.Run();
