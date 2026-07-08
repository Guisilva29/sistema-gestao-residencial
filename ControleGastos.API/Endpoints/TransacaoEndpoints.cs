using ControleGastos.API.Data;
using ControleGastos.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleGastos.API.Endpoints
{
    public static class TransacaoEndpoints
    {
        public static void MapTransacaoEndpoints(this WebApplication app)
        {
            // 1. LISTAR TRANSAÇÕES (GET /transacoes)
            app.MapGet("/transacoes", async (AppDbContext db) =>
            {
                var transacoes = await db.Transacoes.ToListAsync();
                return Results.Ok(transacoes);
            })
            .WithName("ListarTransacoes")
            .WithDescription("Lista todas as transações cadastradas.");

            // 2. CRIAR TRANSAÇÃO (POST /transacoes) 
            app.MapPost("/transacoes", async (Transacao novaTransacao, AppDbContext db) =>
            {
                // Validação simples de preenchimento dos campos obrigatórios
                if (string.IsNullOrWhiteSpace(novaTransacao.Descricao) ||
                    novaTransacao.Valor <= 0 ||
                    string.IsNullOrWhiteSpace(novaTransacao.Tipo))
                {
                    return Results.BadRequest("Descrição, Valor e Tipo válidos são obrigatórios.");
                }

                // Normaliza o tipo para letras minúsculas (evita erros se enviarem 'Despesa' ou 'Receita')
                novaTransacao.Tipo = novaTransacao.Tipo.ToLower();

                if (novaTransacao.Tipo != "despesa" && novaTransacao.Tipo != "receita")
                {
                    return Results.BadRequest("O Tipo da transação deve ser obrigatoriamente 'despesa' ou 'receita'.");
                }

                // REGRA 1: Buscar a pessoa no banco de dados para checar se ela existe
                var pessoa = await db.Pessoas.FindAsync(novaTransacao.PessoaId);
                if (pessoa == null)
                {
                    return Results.BadRequest($"Erro: Nenhuma pessoa encontrada com o ID {novaTransacao.PessoaId}.");
                }

                // REGRA 2: Validar restrição de idade (menores de 18 anos só aceitam despesas)
                if (pessoa.Idade < 18 && novaTransacao.Tipo == "receita")
                {
                    return Results.BadRequest($"Regra de Negócio: A pessoa '{pessoa.Nome}' é menor de idade ({pessoa.Idade} anos) e só pode registrar despesas.");
                }

                // Se passou por todas as validações de segurança, salva no banco
                db.Transacoes.Add(novaTransacao);
                await db.SaveChangesAsync();

                return Results.Created($"/transacoes/{novaTransacao.Id}", novaTransacao);
            })
            .WithName("CriarTransacao")
            .WithDescription("Cadastra uma nova transação validando a idade e a existência da pessoa informada.");
        }
    }
}
