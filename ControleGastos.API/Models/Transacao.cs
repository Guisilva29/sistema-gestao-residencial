namespace ControleGastos.API.Models
{
    /// <summary>
    /// Classe que representa a entidade Transacao no sistema.
    /// </summary>

    public class Transacao
    {

        // Chave primária gerada automaticamente pelo banco de dados (Identity)
        public int Id { get; set; }
        public string Descricao { get; set; } = string.Empty;

        public decimal Valor { get; set; }

        // Armazenar "despesa" ou "receita"
        public string Tipo { get; set; } = string.Empty;

        // Chave estrangeira para a entidade Pessoa, indicando a quem pertence a transação
        public int PessoaId { get; set; }

        // Propriedade de navegação: Permite acessar os detalhes da pessoa
        public Pessoa? Pessoa { get; set; }

    }
}
