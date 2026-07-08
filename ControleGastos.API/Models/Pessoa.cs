using System.Text.Json.Serialization;

namespace ControleGastos.API.Models
{
    /// <summary>
    /// Classe que representa a entidade Pessoa no sistema e no banco de dados.
    /// </summary>
    public class Pessoa
    {
        // O Entity Framework reconhece a propriedade 'Id' automaticamente como chave primária
        // e configura o banco de dados para gerá-la de forma única e automática (Identity).
        public int Id { get; set; }

        public string Nome { get; set; } = string.Empty;

        public int Idade { get; set; }

        // Propriedade de navegação: Indica que uma pessoa pode ter várias transações associadas.
        // O [JsonIgnore] evita que o sistema entre em um loop infinito ao converter os dados para JSON.
        [JsonIgnore]
        public ICollection<Transacao> Transacoes { get; set; } = new List<Transacao>();
    }
}
