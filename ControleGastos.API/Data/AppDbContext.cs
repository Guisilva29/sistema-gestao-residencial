using ControleGastos.API.Models;
using Microsoft.EntityFrameworkCore;


namespace ControleGastos.API.Data
{
    /// <summary>
    /// Contexto do Banco de Dados que gerencia a conexão entre o C# e o banco de dados, permitindo operações CRUD nas entidades definidas.
    /// usando o Entity Framework Core. Ele representa a sessão com o banco de dados e é responsável por mapear as classes do modelo para as tabelas do banco.
    /// </summary>
    public class AppDbContext : DbContext
    { // O constructor recebe as configurações do banco de dados (como a string de conexão) e passa para a classe base DbContext.
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)

        {
        }
        // DbSet representa as tabelas que serão criadas automaticamente mo banco de dados.
        public DbSet<Pessoa> Pessoas { get; set; } = null!;
        public DbSet<Transacao> Transacoes { get; set; } = null!;

        // Esse método configura regras específicas do banco de dados usando o Fluent API do Entity Framework Core.'
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configura a relação de 1 para muitas entre Pessoa e Transacao, garantindo que cada transação esteja associada a uma pessoa.
            modelBuilder.Entity<Transacao>()
                .HasOne(t => t.Pessoa) // Cada transação tem uma pessoa associada
                .WithMany(p => p.Transacoes) // Cada pessoa pode ter muitas transações
                .HasForeignKey(t => t.PessoaId) // A chave estrangeira na tabela Transacao é PessoaId
                .OnDelete(DeleteBehavior.Cascade); // Se uma pessoa for deletada, todas as suas transações também serão deletadas (comportamento de exclusão em cascata).

            base.OnModelCreating(modelBuilder);
        }
    }
}
