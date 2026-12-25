# Rotinas e IA
Use os resumos do P04 para evitar recalcular ZIPs pelo chatbot. Em serviços com agendamento, configure fuso America/Sao_Paulo:
- Diário 20:00: leia resumo_diario.json, indicadores_atuais.json e status_processamento.json; compare com dia anterior, cite cobertura, avalie força/corrida e recuperação.
- Matinal: ao detectar manifesto matinal novo, valide dia e schema, deduplique por nome/hash/noite; leia resumo_matinal.json somente quando atualizado. Separe indisponibilidade de sono ruim.
- Semanal segunda-feira 07:00: analise resumo_semanal.json, período anterior completo quando disponível, carga, desempenho, sono e recuperação.
- Mensal dia 1 07:00: consulte resumo_mensal.json, compare meses equivalentes, indicadores, cobertura e objetivos.

Prompt de referência:
"Consulte apenas minhas pastas privadas autorizadas. Use os resultados do P03/P04 e seus metadados de qualidade; não invente valores nem fórmulas. Explique cada sigla e unidade. Diferencie ausência, zero observado e dados parciais. Compare períodos equivalentes. Proponha opções de treino de acordo com preferências, descanso, dor e fadiga; aguarde aprovação. Não diagnostique condições clínicas por índices experimentais. Não publique dados de saúde."

Para aprovar um plano, atualize treino_planejado.json (P01) com data, status/approval_status, session, cardio e revisão. Quando houver .workout nativo validado, salve somente o plano aprovado na pasta P09. Não confunda o plano com o treino executado. A remoção automática de planos antigos no Apple Watch não está implementada. Os agendamentos do ChatGPT não são transferíveis por ZIP; crie-os na conta do novo operador.
