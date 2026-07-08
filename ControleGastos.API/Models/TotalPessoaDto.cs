namespace ControleGastos.API.Models
{
    /// <summary>
    /// Objeto de transferência de dados que representa o resumo financeiro consolidado por pessoa.
    /// </summary>
    public class TotalPessoaDto
    {
        public int PessoaId { get; set; }
        public string Nome { get; set; } = string.Empty;
        public int Idade { get; set; }
        public decimal TotalReceitas { get; set; }
        public decimal TotalDespesas { get; set; }
        public decimal Saldo => TotalReceitas - TotalDespesas; // Propriedade calculada automaticamente
    }
}
