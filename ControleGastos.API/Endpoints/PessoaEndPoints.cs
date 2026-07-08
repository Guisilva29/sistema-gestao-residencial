using ControleGastos.API.Data;
using ControleGastos.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.API.Endpoints
{
    public static class PessoaEndpoints
    {
        // Método de extensão que registrará as rotas no Program.cs
        public static void MapPessoaEndpoints(this WebApplication app)
        {
            // 1. LISTAR PESSOAS (GET /pessoas)
            app.MapGet("/pessoas", async (AppDbContext db) =>
            {
                var pessoas = await db.Pessoas.ToListAsync();
                return Results.Ok(pessoas);
            })
            .WithName("ListarPessoas")
            .WithDescription("Lista todas as pessoas cadastradas no sistema.");

            // 2. CRIAR PESSOA (POST /pessoas)
            app.MapPost("/pessoas", async (Pessoa novaPessoa, AppDbContext db) =>
            {
                // Regra implícita: Validação simples de preenchimento
                if (string.IsNullOrWhiteSpace(novaPessoa.Nome) || novaPessoa.Idade <= 0)
                {
                    return Results.BadRequest("Nome e Idade válidos são obrigatórios.");
                }

                db.Pessoas.Add(novaPessoa);
                await db.SaveChangesAsync();

                // Retorna o status 211 Created com o objeto criado
                return Results.Created($"/pessoas/{novaPessoa.Idade}", novaPessoa);
            })
            .WithName("CriarPessoa")
            .WithDescription("Cadastra uma nova pessoa no sistema.");

            // 3. DELETAR PESSOA (DELETE /pessoas/{id})
            app.MapDelete("/pessoas/{id:int}", async (int id, AppDbContext db) =>
            {
                var pessoa = await db.Pessoas.FindAsync(id);

                if (pessoa == null)
                {
                    return Results.NotFound("Pessoa não encontrada.");
                }

                // Remove a pessoa. O EF Core cuidará de apagar as transações associadas em cascata (Cascade)!
                db.Pessoas.Remove(pessoa);
                await db.SaveChangesAsync();

                return Results.NoContent();
            })
            .WithName("DeletarPessoa")
            .WithDescription("Remove uma pessoa do sistema e deleta todas as suas transações em cascata.");

            // 4. CONSULTA DE TOTAIS (GET /pessoas/totais)
            app.MapGet("/pessoas/totais", async (AppDbContext db) =>
            {
                // Carrega as pessoas do banco incluindo suas transações associadas
                var pessoasComTransacoes = await db.Pessoas
                    .Include(p => p.Transacoes)
                    .ToListAsync();

                // Transforma a lista do banco no formato consolidado do nosso DTO
                var resultado = pessoasComTransacoes.Select(p => new TotalPessoaDto
                {
                    PessoaId = p.Id,
                    Nome = p.Nome,
                    Idade = p.Idade,
                    // Filtra e soma apenas o valor das receitas daquela pessoa específica
                    TotalReceitas = p.Transacoes.Where(t => t.Tipo == "receita").Sum(t => t.Valor),
                    // Filtra e soma apenas o valor das despesas daquela pessoa específica
                    TotalDespesas = p.Transacoes.Where(t => t.Tipo == "despesa").Sum(t => t.Valor)
                }).ToList();

                return Results.Ok(resultado);
            })
            .WithName("ConsultarTotais")
            .WithDescription("Retorna o balanço financeiro individual com o total de receitas, despesas e saldo de cada pessoa.");

        }
    }
}
