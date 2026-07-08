# ?? Sistema de Controle de Gastos Residenciais 
Desafio tecnico Full-Stack desenvolvido para o processo seletivo de Estagio. 
O sistema gerencia o orcamento de uma residencia, calculando receitas, despesas e saldos individuais, alem do balanco geral consolidado de toda a casa. 
## ?? Tecnologias Utilizadas 
- Back-end: .NET / C# utilizando Minimal APIs. 
- Front-end: React com TypeScript e Vite. 
- Banco de Dados: SQLite atraves do Entity Framework Core (banco.db). 
## ?? Regras de Negocio Implementadas 
1. Protecao a Menores (Validacao no Servidor): Proibe receitas para menores de 18 anos. 
2. Exclusao em Cascata: Apaga o historico de transacoes se a pessoa for deletada. 
3. Reatividade e Interface de Alto Contraste: Atualiza os saldos na tela na mesma hora, sem precisar de F5 (Modo Escuro nativo). 
