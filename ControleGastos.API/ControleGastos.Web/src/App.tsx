import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import type { Pessoa, Transacao, TotalPessoa } from './types/index';

function App() {
    // --- ESTADOS DA APLICAÇÃO (React Hooks) ---
    const [pessoas, setPessoas] = useState<Pessoa[]>([]);
    const [totais, setTotais] = useState<TotalPessoa[]>([]);
    const [erro, setErro] = useState<string | null>(null);

    // Estados dos Formulários
    const [nome, setNome] = useState('');
    const [idade, setIdade] = useState('');

    const [descricao, setDescricao] = useState('');
    const [valor, setValor] = useState('');
    const [tipo, setTipo] = useState<'despesa' | 'receita'>('despesa');
    const [pessoaSelecionadaId, setPessoaSelecionadaId] = useState('');

    // --- CARREGAMENTO INICIAL DOS DADOS ---
    const carregarDados = async () => {
        try {
            setErro(null);
            const listaPessoas = await apiService.listarPessoas();
            const listaTotais = await apiService.consultarTotais();
            setPessoas(listaPessoas);
            setTotais(listaTotais);
        } catch (err: any) {
            setErro('Verifique se o Back-end (.NET) está ligado! Erro: ' + err.message);
        }
    };

    useEffect(() => {
        carregarDados();
    }, []);

    // --- AÇÕES DOS FORMULÁRIOS (SUBMITS) ---

    // Salvar Pessoa
    const handleCriarPessoa = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nome || !idade) return;

        try {
            setErro(null);
            await apiService.criarPessoa({ nome, idade: Number(idade) });
            setNome('');
            setIdade('');
            carregarDados(); // Atualiza a tela com os novos dados do banco
        } catch (err: any) {
            setErro(err.message);
        }
    };

    // Salvar Transação
    const handleCriarTransacao = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!descricao || !valor || !pessoaSelecionadaId) return;

        try {
            setErro(null);
            await apiService.criarTransacao({
                descricao,
                valor: Number(valor),
                tipo,
                pessoaId: Number(pessoaSelecionadaId)
            });
            setDescricao('');
            setValor('');
            await carregarDados(); // Atualiza a lista e recalcula os saldos
        } catch (err: any) {
            // CRITÉRIO DE AVALIAÇÃO: Captura a rejeição do C# (ex: menor de idade com receita) e exibe o alerta na tela!
            setErro(err.message);
        }
    };

    // Deletar Pessoa (Ativa o Cascade Delete no Banco)
    const handleDeletarPessoa = async (id: number) => {
        if (!confirm('Ao deletar esta pessoa, todas as transações dela serão apagadas. Confirmar?')) return;
        try {
            setErro(null);
            await apiService.deletarPessoa(id);
            carregarDados();
        } catch (err: any) {
            setErro(err.message);
        }
    };

    // --- CÁLCULO DOS TOTAIS GERAIS (Exigência do Teste Técnico) ---
    // Usa o método .reduce do JavaScript para somar todos os saldos da lista vinda da API
    const geralReceitas = totais.reduce((sum, item) => sum + item.totalReceitas, 0);
    const geralDespesas = totais.reduce((sum, item) => sum + item.totalDespesas, 0);
    const saldoLiquidoGeral = geralReceitas - geralDespesas;

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto', color: '#333' }}>
            <h1>🏡 Controle de Gastos Residenciais</h1>

            {/* Painel de Alertas de Erro / Regras de Negócio */}
            {erro && (
                <div style={{ backgroundColor: '#ffdbdb', color: '#bd0000', padding: '15px', borderRadius: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
                    ⚠️ {erro}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>

                {/* SEÇÃO 1: CADASTRO E LISTAGEM DE PESSOAS */}
                <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', backgroundColor: '#fdfdfd' }}>
                    <h2 style={{ color: '#ffffff' }}>👤 Cadastro de Pessoas</h2>
                    <form onSubmit={handleCriarPessoa} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" placeholder="Nome Completo" value={nome} onChange={e => setNome(e.target.value)} required style={{ padding: '8px' }} />
                        <input type="number" placeholder="Idade" value={idade} onChange={e => setIdade(e.target.value)} required style={{ padding: '8px' }} />
                        <button type="submit" style={{ backgroundColor: '#28a745', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>Salvar Pessoa</button>
                    </form>

                    <h3 style={{ marginTop: '20px' }}>Pessoas Cadastradas</h3>
                    <ul style={{ paddingLeft: '20px' }}>
                        {pessoas.map(p => (
                            <li key={p.id} style={{ marginBottom: '8px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>{p.nome} ({p.idade} anos)</span>
                                    <button onClick={() => handleDeletarPessoa(p.id)} style={{ backgroundColor: '#dc3545', color: '#fff', border: 'none', padding: '4px 8px', cursor: 'pointer', borderRadius: '4px' }}>Excluir</button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* SEÇÃO 2: CADASTRO DE TRANSAÇÕES */}
                <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px', backgroundColor: '#fdfdfd' }}>
                    <h2>💰 Cadastro de Transações</h2>
                    <form onSubmit={handleCriarTransacao} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <select value={pessoaSelecionadaId} onChange={e => setPessoaSelecionadaId(e.target.value)} required style={{ padding: '8px' }}>
                            <option value="">Selecione a Pessoa vinculada...</option>
                            {pessoas.map(p => (
                                <option key={p.id} value={p.id}>{p.nome} ({p.idade} anos)</option>
                            ))}
                        </select>
                        <input type="text" placeholder="Descrição (Ex: Conta de Luz)" value={descricao} onChange={e => setDescricao(e.target.value)} required style={{ padding: '8px' }} />
                        <input type="number" step="0.01" placeholder="Valor (R$)" value={valor} onChange={e => setValor(e.target.value)} required style={{ padding: '8px' }} />

                        <div style={{ display: 'flex', gap: '20px', padding: '5px 0' }}>
                            <label><input type="radio" name="tipo" checked={tipo === 'despesa'} onChange={() => setTipo('despesa')} /> Despesa</label>
                            <label><input type="radio" name="tipo" checked={tipo === 'receita'} onChange={() => setTipo('receita')} /> Receita</label>
                        </div>

                        <button type="submit" style={{ backgroundColor: '#007bff', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>Lançar Transação</button>
                    </form>
                </div>
            </div>

            
            {/* SEÇÃO 3: CONSULTA DE TOTAIS */}
            <div style={{ border: '2px solid #0056b3', padding: '25px', borderRadius: '8px', backgroundColor: '#f8f9fa', marginTop: '20px' }}>
                <h2 style={{ color: '#0056b3 !important', margin: '0 0 20px 0', fontSize: '2em', fontWeight: 'bold', borderBottom: '2px solid #0056b3', paddingBottom: '10px' }}>
                    📊 Consulta de Totais e Balanço Geral
                </h2>


                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '1.1em' }}>

                    <thead>
                        <tr style={{ backgroundColor: '#f2f2f2' }}>
                            <th style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Pessoa</th>
                            <th style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Idade</th>
                            <th style={{ padding: '10px', borderBottom: '2px solid #ddd', color: '#28a745' }}>(+) Receitas</th>
                            <th style={{ padding: '10px', borderBottom: '2px solid #ddd', color: '#dc3545' }}>(-) Despesas</th>
                            <th style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>(=) Saldo Individual</th>
                        </tr>
                    </thead>
                    <tbody>
                        {totais.map(t => (
                            <tr key={t.pessoaId}>
                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{t.nome}</td>
                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>{t.idade}</td>
                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd', color: '#28a745' }}>R$ {t.totalReceitas.toFixed(2)}</td>
                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd', color: '#dc3545' }}>R$ {t.totalDespesas.toFixed(2)}</td>
                                <td style={{ padding: '10px', borderBottom: '1px solid #ddd', fontWeight: 'bold', color: t.saldo >= 0 ? '#28a745' : '#dc3545' }}>R$ {t.saldo.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                    {/* RODAPÉ DA TABELA: EXIBE OS TOTAIS GERAIS ACUMULADOS */}
                    <tfoot>
                        <tr style={{ backgroundColor: '#e9ecef', fontWeight: 'bold' }}>
                            <td colSpan={2} style={{ padding: '15px' }}>TOTAL GERAL (RESIDENCIAL):</td>
                            <td style={{ padding: '15px', color: '#28a745' }}>R$ {geralReceitas.toFixed(2)}</td>
                            <td style={{ padding: '15px', color: '#dc3545' }}>R$ {geralDespesas.toFixed(2)}</td>
                            <td style={{ padding: '15px', fontSize: '1.1em', color: saldoLiquidoGeral >= 0 ? '#28a745' : '#dc3545' }}>R$ {saldoLiquidoGeral.toFixed(2)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}

export default App;
