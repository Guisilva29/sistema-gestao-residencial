// Interface que representa os dados de uma Pessoa vindos da API
export interface Pessoa {
    id: number;
    nome: string;
    idade: number;
}

// Interface que mapeia uma Transação. 
// O caractere '?' no id significa que ele é opcional (pois o banco gera sozinho no POST)
export interface Transacao {
    id?: number;
    descricao: string;
    valor: number;
    tipo: 'despesa' | 'receita'; // Restrição rígida: só aceita uma dessas duas palavras
    pessoaId: number;
}

// Interface que mapeia o retorno customizado do endpoint de totais e saldos individuais
export interface TotalPessoa {
    pessoaId: number;
    nome: string;
    idade: number;
    totalReceitas: number;
    totalDespesas: number;
    saldo: number;
}
