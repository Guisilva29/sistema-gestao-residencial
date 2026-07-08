import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import type { Pessoa, Transacao, TotalPessoa } from './types/index';

function App() {
  // --- ESTADOS DA APLICAÇÃO ---
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [totais, setTotais] = useState<TotalPessoa[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]); // Novo estado para o extrato detalhado
  const [erro, setErro] = useState<string | null>(null);

  // Estados dos Formulários
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState<'despesa' | 'receita'>('despesa');
  const [pessoaSelecionadaId, setPessoaSelecionadaId] = useState('');

  // --- FUNÇÃO DE CARREGAMENTO FORÇADO ---
  const carregarDadosDoBanco = async () => {
    try {
      setErro(null);
      const [listaPessoas, listaTotais, listaTransacoes] = await Promise.all([
        apiService.listarPessoas(),
        apiService.consultarTotais(),
        apiService.listarTransacoes()
      ]);
      
      // Força a atualização do estado criando novos arrays limpos (ignora cache do navegador)
      setPessoas([...listaPessoas]);
      setTotais([...listaTotais]);
      setTransacoes([...listaTransacoes]);
    } catch (err: any) {
      setErro('Verifique se o Back-end (.NET) está ligado! Erro: ' + err.message);
    }
  };

  useEffect(() => {
    carregarDadosDoBanco();
  }, []);

  // --- SUBMITS DOS FORMULÁRIOS ---
  const handleCriarPessoa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !idade) return;
    try {
      setErro(null);
      await apiService.criarPessoa({ nome, idade: Number(idade) });
      setNome('');
      setIdade('');
      await carregarDadosDoBanco(); // Atualiza na hora
    } catch (err: any) {
      setErro(err.message);
    }
  };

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
      await carregarDadosDoBanco(); // Garante o recálculo dos totais e o novo extrato imediatamente
    } catch (err: any) {
      setErro(err.message);
    }
  };

  const handleDeletarPessoa = async (id: number) => {
    if (!confirm('Ao deletar esta pessoa, todas as transações dela serão apagadas. Confirmar?')) return;
    try {
      setErro(null);
      await apiService.deletarPessoa(id);
      await carregarDadosDoBanco();
    } catch (err: any) {
      setErro(err.message);
    }
  };

  // --- CÁLCULO DOS TOTAIS GERAIS AUTOMÁTICOS ---
  const geralReceitas = totais.reduce((sum, item) => sum + item.totalReceitas, 0);
  const geralDespesas = totais.reduce((sum, item) => sum + item.totalDespesas, 0);
  const saldoLiquidoGeral = geralReceitas - geralDespesas;
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto', color: '#fff' }}>
      <h1 style={{ color: '#ffffff', marginBottom: '25px', textAlign: 'center' }}>🏡 Controle de Gastos Residenciais</h1>

      {erro && (
        <div style={{ backgroundColor: '#ffdbdb', color: '#bd0000', padding: '15px', borderRadius: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
          ⚠️ {erro}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        {/* SEÇÃO 1: CADASTRO DE PESSOAS */}
        <div style={{ border: '1px solid #444', padding: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e' }}>
          <h2 style={{ color: '#ffffff', marginBottom: '15px' }}>👤 Cadastro de Pessoas</h2>
          <form onSubmit={handleCriarPessoa} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <input type="text" placeholder="Nome Completo" value={nome} onChange={e => setNome(e.target.value)} required style={{ padding: '8px', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
            <input type="number" placeholder="Idade" value={idade} onChange={e => setIdade(e.target.value)} required style={{ padding: '8px', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
            <button type="submit" style={{ backgroundColor: '#28a745', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>Salvar Pessoa</button>
          </form>

          <h3 style={{ marginTop: '20px', color: '#bbb' }}>Pessoas Cadastradas</h3>
          <ul style={{ paddingLeft: '0', listStyle: 'none' }}>
            {pessoas.map(p => (
              <li key={p.id} style={{ marginBottom: '8px', backgroundColor: '#2d2d2d', padding: '8px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{p.nome} ({p.idade} anos)</span>
                <button onClick={() => handleDeletarPessoa(p.id)} style={{ backgroundColor: '#dc3545', color: '#fff', border: 'none', padding: '4px 8px', cursor: 'pointer', borderRadius: '4px' }}>Excluir</button>
              </li>
            ))}
          </ul>
        </div>

        {/* SEÇÃO 2: CADASTRO DE TRANSAÇÕES */}
        <div style={{ border: '1px solid #444', padding: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e' }}>
          <h2 style={{ color: '#ffffff', marginBottom: '15px' }}>💰 Cadastro de Transações</h2>
          <form onSubmit={handleCriarTransacao} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <select value={pessoaSelecionadaId} onChange={e => setPessoaSelecionadaId(e.target.value)} required style={{ padding: '8px', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }}>
              <option value="">Selecione a Pessoa vinculada...</option>
              {pessoas.map(p => (
                <option key={p.id} value={p.id}>{p.nome} ({p.idade} anos)</option>
              ))}
            </select>
            <input type="text" placeholder="Descrição (Ex: Conta de Luz)" value={descricao} onChange={e => setDescricao(e.target.value)} required style={{ padding: '8px', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
            <input type="number" step="0.01" placeholder="Valor (R$)" value={valor} onChange={e => setValor(e.target.value)} required style={{ padding: '8px', backgroundColor: '#333', color: '#fff', border: '1px solid #555' }} />
            <div style={{ display: 'flex', gap: '20px', padding: '5px 0' }}>
              <label><input type="radio" name="tipo" checked={tipo === 'despesa'} onChange={() => setTipo('despesa')} /> Despesa</label>
              <label><input type="radio" name="tipo" checked={tipo === 'receita'} onChange={() => setTipo('receita')} /> Receita</label>
            </div>
            <button type="submit" style={{ backgroundColor: '#007bff', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', borderRadius: '4px', fontWeight: 'bold' }}>Lançar Transação</button>
          </form>
        </div>
      </div>

      {/* SEÇÃO 3: DETALHAMENTO DE GASTOS (O EXTRATO REQUISITADO COM DESCRIÇÕES) */}
      <div style={{ border: '1px solid #444', padding: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e', marginBottom: '30px' }}>
        <h2 style={{ color: '#00d2ff', margin: '0 0 15px 0', fontSize: '1.6em', fontWeight: 'bold' }}>📄 Extrato Detalhado de Lançamentos</h2>
        <div style={{ maxHeight: '250px', overflowY: 'auto', backgroundColor: '#121212', borderRadius: '4px', padding: '10px' }}>
          {transacoes.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center' }}>Nenhuma transação lançada ainda.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #444', color: '#aaa' }}>
                  <th style={{ padding: '8px' }}>Pessoa Beneficiada</th>
                  <th style={{ padding: '8px' }}>Descrição do Gasto/Ganho</th>
                  <th style={{ padding: '8px' }}>Tipo</th>
                  <th style={{ padding: '8px', textAlign: 'right' }}>Valor</th>
                </tr>
              </thead>
              <tbody>
                {transacoes.map((t) => {
                  const dono = pessoas.find(p => p.id === t.pessoaId);
                  return (
                    <tr key={t.id} style={{ borderBottom: '1px solid #222' }}>
                      <td style={{ padding: '8px' }}>{dono ? dono.nome : `ID: ${t.pessoaId}`}</td>
                      <td style={{ padding: '8px', color: '#ddd' }}>{t.descricao}</td>
                      <td style={{ padding: '8px', fontWeight: 'bold', color: t.tipo === 'receita' ? '#2db94d' : '#ff4d4d' }}>
                        {t.tipo.toUpperCase()}
                      </td>
                      <td style={{ padding: '8px', textAlign: 'right', color: t.tipo === 'receita' ? '#2db94d' : '#ff4d4d' }}>
                        R$ {t.valor.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* SEÇÃO 4: RESUMO DE TOTAIS */}
      <div style={{ border: '1px solid #444', padding: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e' }}>
        <h2 style={{ color: '#00d2ff', margin: '0 0 20px 0', fontSize: '1.8em', fontWeight: 'bold', borderBottom: '2px solid #00d2ff', paddingBottom: '10px' }}>
          📊 Balanço Geral Residencial (Saldos Consolidados)
        </h2>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '15px' }}>
          <thead>
            <tr style={{ backgroundColor: '#2d2d2d' }}>
              <th style={{ padding: '12px', borderBottom: '2px solid #555' }}>Pessoa</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #555' }}>Idade</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #555', color: '#2db94d' }}>(+) Receitas</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #555', color: '#ff4d4d' }}>(-) Despesas</th>
              <th style={{ padding: '12px', borderBottom: '2px solid #555' }}>(=) Saldo Individual</th>
            </tr>
          </thead>
          <tbody>
            {totais.map(t => (
              <tr key={t.pessoaId} style={{ borderBottom: '1px solid #333' }}>
                <td style={{ padding: '12px' }}>{t.nome}</td>
                <td style={{ padding: '12px' }}>{t.idade}</td>
                <td style={{ padding: '12px', color: '#2db94d' }}>R$ {t.totalReceitas.toFixed(2)}</td>
                <td style={{ padding: '12px', color: '#ff4d4d' }}>R$ {t.totalDespesas.toFixed(2)}</td>
                <td style={{ padding: '12px', fontWeight: 'bold', color: t.saldo >= 0 ? '#2db94d' : '#ff4d4d' }}>R$ {t.saldo.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ backgroundColor: '#2d2d2d', fontWeight: 'bold' }}>
              <td colSpan={2} style={{ padding: '15px' }}>TOTAL GERAL (RESIDENCIAL):</td>
              <td style={{ padding: '15px', color: '#2db94d' }}>R$ {geralReceitas.toFixed(2)}</td>
              <td style={{ padding: '15px', color: '#ff4d4d' }}>R$ {geralDespesas.toFixed(2)}</td>
              <td style={{ padding: '15px', fontSize: '1.1em', color: saldoLiquidoGeral >= 0 ? '#2db94d' : '#ff4d4d' }}>R$ {saldoLiquidoGeral.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default App;
