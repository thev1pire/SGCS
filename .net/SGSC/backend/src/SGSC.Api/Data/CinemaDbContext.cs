using Microsoft.EntityFrameworkCore;
using SGSC.Api.Models;

namespace SGSC.Api.Data;

public class CinemaDbContext : DbContext
{
    public CinemaDbContext(DbContextOptions<CinemaDbContext> options)
        : base(options)
    {
    }

    public DbSet<Utilisateur> Utilisateurs => Set<Utilisateur>();
    public DbSet<Genre> Genres => Set<Genre>();
    public DbSet<Film> Films => Set<Film>();
    public DbSet<Salle> Salles => Set<Salle>();
    public DbSet<Siege> Sieges => Set<Siege>();
    public DbSet<Seance> Seances => Set<Seance>();
    public DbSet<Promotion> Promotions => Set<Promotion>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<Billet> Billets => Set<Billet>();
    public DbSet<Paiement> Paiements => Set<Paiement>();
    public DbSet<Avis> Avis => Set<Avis>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Utilisateur (RG-01: Email unique)
        modelBuilder.Entity<Utilisateur>(entity =>
        {
            entity.ToTable("Utilisateurs");
            entity.HasIndex(u => u.Email).IsUnique();
        });

        // 2. Genre (Nom unique)
        modelBuilder.Entity<Genre>(entity =>
        {
            entity.ToTable("Genres");
            entity.HasIndex(g => g.Nom).IsUnique();
        });

        // 3. Film & N-N FilmGenres (RG-02)
        modelBuilder.Entity<Film>(entity =>
        {
            entity.ToTable("Films");
            entity.HasMany(f => f.Genres)
                .WithMany(g => g.Films)
                .UsingEntity<Dictionary<string, object>>(
                    "FilmGenres",
                    j => j.HasOne<Genre>().WithMany().HasForeignKey("GenreId").OnDelete(DeleteBehavior.Cascade),
                    j => j.HasOne<Film>().WithMany().HasForeignKey("FilmId").OnDelete(DeleteBehavior.Cascade),
                    j => j.HasKey("FilmId", "GenreId"));
        });

        // 4. Salle (Nom unique)
        modelBuilder.Entity<Salle>(entity =>
        {
            entity.ToTable("Salles");
            entity.HasIndex(s => s.Nom).IsUnique();
        });

        // 5. Siege (RG-03: Contrainte UNIQUE (SalleId, Rangee, Numero))
        modelBuilder.Entity<Siege>(entity =>
        {
            entity.ToTable("Sieges");
            entity.Property(s => s.SupplementPrix).HasPrecision(18, 2);
            entity.HasIndex(s => new { s.SalleId, s.Rangee, s.Numero }).IsUnique();

            entity.HasOne(s => s.Salle)
                .WithMany(sa => sa.Sieges)
                .HasForeignKey(s => s.SalleId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // 6. Seance (RG-04)
        modelBuilder.Entity<Seance>(entity =>
        {
            entity.ToTable("Seances");
            entity.Property(s => s.PrixBase).HasPrecision(18, 2);
            entity.HasIndex(s => new { s.SalleId, s.DateHeureDebut });

            entity.HasOne(s => s.Film)
                .WithMany(f => f.Seances)
                .HasForeignKey(s => s.FilmId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(s => s.Salle)
                .WithMany(sa => sa.Seances)
                .HasForeignKey(s => s.SalleId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 7. Promotion (Code unique)
        modelBuilder.Entity<Promotion>(entity =>
        {
            entity.ToTable("Promotions");
            entity.Property(p => p.PourcentageReduction).HasPrecision(5, 2);
            entity.HasIndex(p => p.Code).IsUnique();
        });

        // 8. Reservation (Reference unique)
        modelBuilder.Entity<Reservation>(entity =>
        {
            entity.ToTable("Reservations");
            entity.Property(r => r.MontantTotal).HasPrecision(18, 2);
            entity.HasIndex(r => r.Reference).IsUnique();

            entity.HasOne(r => r.Utilisateur)
                .WithMany(u => u.Reservations)
                .HasForeignKey(r => r.UtilisateurId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(r => r.Seance)
                .WithMany(s => s.Reservations)
                .HasForeignKey(r => r.SeanceId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(r => r.Promotion)
                .WithMany(p => p.Reservations)
                .HasForeignKey(r => r.PromotionId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // 9. Billet (RG-06 & RG-11: CodeQR unique, prévention chemins cascades multiples SQL Server)
        modelBuilder.Entity<Billet>(entity =>
        {
            entity.ToTable("Billets");
            entity.Property(b => b.PrixFinal).HasPrecision(18, 2);
            entity.HasIndex(b => b.CodeQR).IsUnique();
            entity.HasIndex(b => new { b.SeanceId, b.SiegeId });

            entity.HasOne(b => b.Reservation)
                .WithMany(r => r.Billets)
                .HasForeignKey(b => b.ReservationId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(b => b.Siege)
                .WithMany(s => s.Billets)
                .HasForeignKey(b => b.SiegeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(b => b.Seance)
                .WithMany(s => s.Billets)
                .HasForeignKey(b => b.SeanceId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // 10. Paiement (1-to-0..1 avec Reservation, ReservationId unique)
        modelBuilder.Entity<Paiement>(entity =>
        {
            entity.ToTable("Paiements");
            entity.Property(p => p.Montant).HasPrecision(18, 2);
            entity.HasIndex(p => p.ReservationId).IsUnique();

            entity.HasOne(p => p.Reservation)
                .WithOne(r => r.Paiement)
                .HasForeignKey<Paiement>(p => p.ReservationId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // 11. Avis (RG-13: Contrainte UNIQUE (UtilisateurId, FilmId) + Note entre 1 et 5)
        modelBuilder.Entity<Avis>(entity =>
        {
            entity.ToTable("Avis", t =>
                t.HasCheckConstraint("CK_Avis_Note_Range", "[Note] >= 1 AND [Note] <= 5"));

            entity.HasIndex(a => new { a.UtilisateurId, a.FilmId }).IsUnique();

            entity.HasOne(a => a.Utilisateur)
                .WithMany(u => u.Avis)
                .HasForeignKey(a => a.UtilisateurId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(a => a.Film)
                .WithMany(f => f.Avis)
                .HasForeignKey(a => a.FilmId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
