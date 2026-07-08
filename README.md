# 🏡 Sistema de Controle de Gastos Residenciais 
Desafio técnico Full-Stack desenvolvido para o processo seletivo de Estágio. 
O sistema gerencia o orçamento de uma residência, calculando receitas, despesas e saldos individuais, além do balanço geral consolidado de toda a casa. 
 
## 🚀 Tecnologias Utilizadas 
- Back-end: .NET / C# utilizando Minimal APIs. 
- Front-end: React com TypeScript e Vite. 
- Banco de Dados: SQLite através do Entity Framework Core (banco.db). 
 
## 🧠 Regras de Negócio Implementadas 
1. Proteção a Menores (Validação no Servidor): Proíbe receitas para menores de 18 anos. 
2. Exclusão em Cascata: Apaga o histórico de transações se a pessoa for deletada. 
3. Reatividade e Interface de Alto Contraste: Atualiza os saldos na tela na mesma hora, sem precisar de F5 (Modo Escuro nativo). 
