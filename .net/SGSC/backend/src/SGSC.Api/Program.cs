using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using SGSC.Api.BackgroundJobs;
using SGSC.Api.Data;
using SGSC.Api.Middlewares;
using SGSC.Api.Services;
using SGSC.Api.Services.Interfaces;

var builder = WebApplication.CreateBuilder(args);

// 1. Controllers & OpenAPI
builder.Services.AddRouting(options => options.LowercaseUrls = true);
builder.Services.AddControllers();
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
        ClockSkew = TimeSpan.FromMinutes(1)
    };
});

builder.Services.AddAuthorization();

// 5. Services métiers & BackgroundJobs
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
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
