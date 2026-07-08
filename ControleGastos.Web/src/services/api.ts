import type { Pessoa, Transacao, TotalPessoa } from '../types/index';




// URL base Back-end em .NET (ajustar a porta se necessário)
const API_URL = 'https://localhost:7230';

export const apiService = {
    // 1. MÉTODOS DE PESSOAS
    async listarPessoas(): Promise<Pessoa[]> {
        const response = await fetch(`${API_URL}/pessoas`);
        return response.json();
    },

    async criarPessoa(pessoa: Omit<Pessoa, 'id'>): Promise<Pessoa> {
        const response = await fetch(`${API_URL}/pessoas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pessoa)
        });
        if (!response.ok) {
            const erroText = await response.text();
            throw new Error(erroText || 'Erro ao criar pessoa');
        }
        return response.json();
    },

    async deletarPessoa(id: number): Promise<void> {
        const response = await fetch(`${API_URL}/pessoas/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Erro ao deletar pessoa');
    },

    // 2. MÉTODOS DE TRANSAÇÕES
    async listarTransacoes(): Promise<Transacao[]> {
        const response = await fetch(`${API_URL}/transacoes`);
        return response.json();
    },

    async criarTransacao(transacao: Transacao): Promise<Transacao> {
        const response = await fetch(`${API_URL}/transacoes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transacao)
        });

        // REGRA DE NEGÓCIO: Se o back-end em C# rejeitar (ex: receita para menor de idade),
        // o 'response.ok' será falso e é capturada a mensagem exata do erro aqui!
        if (!response.ok) {
            const erroText = await response.text();
            throw new Error(erroText || 'Erro ao criar transação');
        }
        return response.json();
    },

    // 3. MÉTODO DE CONSULTA DE TOTAIS
    async consultarTotais(): Promise<TotalPessoa[]> {
        const response = await fetch(`${API_URL}/pessoas/totais`);
        return response.json();
    }
};
