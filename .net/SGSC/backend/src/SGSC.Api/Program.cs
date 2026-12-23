using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SGSC.Api.BackgroundJobs;
using SGSC.Api.Data;
using SGSC.Api.DTOs.Common;
using SGSC.Api.Middlewares;
using SGSC.Api.Security;
using SGSC.Api.Services;
using SGSC.Api.Services.Interfaces;

var builder = WebApplication.CreateBuilder(args);

// 1. Controllers & OpenAPI
builder.Services.AddRouting(options => options.LowercaseUrls = true);
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();

// 2. Entity Framework Core - SQL Server LocalDB (Approche Code-First)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Server=(localdb)\\mssqllocaldb;Database=SGSC_CinemaDb;Trusted_Connection=True;MultipleActiveResultSets=true";

builder.Services.AddDbContext<CinemaDbContext>(options =>
    options.UseSqlServer(connectionString));

// 3. CORS Policy pour le frontend React Vite (http://localhost:5173)
const string FrontendCorsPolicy = "FrontendCorsPolicy";
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy(FrontendCorsPolicy, policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// 4. Authentification JWT Bearer & Autorisation RBAC (Client, Caissier, Admin)
var jwtKey = builder.Configuration["Jwt:Key"]
    ?? "SGSC_Cinema_Development_Secret_Signing_Key_ChangeInProduction_2026!";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "SGSC.Api";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "SGSC.Client";

var jsonErrorOptions = new JsonSerializerOptions
{
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
};

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        NameClaimType = ClaimTypes.NameIdentifier,
        RoleClaimType = ClaimTypes.Role,
        ClockSkew = TimeSpan.FromMinutes(1)
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            if (string.IsNullOrEmpty(context.Token))
            {
                var cookieService = context.HttpContext.RequestServices.GetRequiredService<IAuthCookieService>();
                var cookieToken = cookieService.GetAccessToken(context.Request);
                if (!string.IsNullOrEmpty(cookieToken))
                {
                    context.Token = cookieToken;
                }
            }

            return Task.CompletedTask;
        },
        OnChallenge = async context =>
        {
            context.HandleResponse();
            if (context.Response.HasStarted)
                return;

            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            context.Response.ContentType = "application/json";

            var error = new ApiErrorResponseDto(
                StatusCode: StatusCodes.Status401Unauthorized,
                Message: "Authentification requise. Veuillez fournir un jeton JWT valide.",
                Detail: null,
                Timestamp: DateTime.UtcNow);

            await context.Response.WriteAsync(JsonSerializer.Serialize(error, jsonErrorOptions));
        },
        OnForbidden = async context =>
        {
            if (context.Response.HasStarted)
                return;

            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            context.Response.ContentType = "application/json";

            var error = new ApiErrorResponseDto(
                StatusCode: StatusCodes.Status403Forbidden,
                Message: "Accès refusé. Votre rôle ne dispose pas des autorisations nécessaires pour cet espace.",
                Detail: null,
                Timestamp: DateTime.UtcNow);

            await context.Response.WriteAsync(JsonSerializer.Serialize(error, jsonErrorOptions));
        }
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(AuthorizationPolicies.ClientAccess, policy =>
        policy.RequireRole(Roles.Client));
    options.AddPolicy(AuthorizationPolicies.CaissierAccess, policy =>
        policy.RequireRole(Roles.Caissier));
    options.AddPolicy(AuthorizationPolicies.AdminAccess, policy =>
        policy.RequireRole(Roles.Admin));
});

// 5. Services métiers & BackgroundJobs
builder.Services.Configure<AuthCookieOptions>(
    builder.Configuration.GetSection(AuthCookieOptions.SectionName));
builder.Services.AddSingleton<IAuthCookieService, AuthCookieService>();
builder.Services.AddSingleton<IPasswordHasherService, PasswordHasherService>();
builder.Services.AddSingleton<IAuthUserStore, InMemoryAuthUserStore>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITarificationService, TarificationService>();
builder.Services.AddHostedService<ReservationExpirationService>();

var app = builder.Build();

// 6. Pipeline HTTP
app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "SGSC Cinema API v1");
        options.RoutePrefix = "swagger";
        options.DocumentTitle = "SGSC — API Gestion Cinéma (Swagger UI)";
    });
}

app.UseCors(FrontendCorsPolicy);

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();

public partial class Program { }
