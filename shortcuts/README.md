# Atalhos iPhone — reconstrução manual

O formato .shortcut do iOS normalmente exige exportação/assinatura pelo sistema. Este pacote fornece a lógica, não binário nativo assinado. É necessário um exportador que tenha acesso autorizado ao HealthKit e exporte JSON com o esquema compatível (ex.: app Health Auto Export, quando compatível com seus recursos/plano). O ZIP nativo do Apple Saúde em XML não é o mesmo formato.

## Exportar saúde
Crie um atalho que solicita ao exportador sete JSONs na mesma janela: dados_gerais.json, fc_cardiaca.json, respiracao.json, spo2.json, sono.json, treinos.json e vcf.json (ou vfc.json). Use granularidade de amostra, não apenas totais diários, e preserve elementos de segmentos, workouts e fontes. Arquivos métricos usam data.metrics e treinos data.workouts. Veja examples/.
1. Defina a janela de datas e tipo de exportação, matinal ou convencional (pós-treino/diária).
2. Crie manifesto_exportacao.json com schema_version=1, tipo_exportacao, data_exportacao no fuso local e data_hora_exportacao ISO-8601.
3. Compacte os oito arquivos na raiz de um ZIP, sem pasta intermediária.
4. Nomeie AppleHealth_AAAA-MM-DD_HH-mm-ss.zip.
5. Codifique o ZIP em Base64, sem quebra de linha. Use Obter Conteúdo de URL (POST JSON) para o endereço /exec do serviço ingestão, com propriedades token, nome, arquivo. Mostre alerta em caso de sucesso=false. Não publique o atalho contendo o token.
6. Gatilhos sugeridos: manual matinal pela Central de Controle, após desligar Foco Treino (com espera de 2 min) e diária às 18:30. Valide dados e manifesto; não conte o mesmo sono repetidamente.

## Importar treino de corrida
Gere/compartilhe um arquivo nativo .workout a partir de um app compatível com WorkoutKit ou do fluxo de compartilhamento do Fitness. Não renomeie JSON arbitrário para .workout. Salve em Drive na pasta P09, nome AAAA-MM-DD_Treino-A.workout. O serviço lê o mais recentemente modificado entre os válidos de até 1 MiB.
1. Crie atalho Importar treino de corrida.
2. Obter Conteúdo de URL: POST JSON para URL /exec do P09; campo token.
3. Obter valor sucesso do resultado. Comparar com número 1 (se necessário, calcular valor + 0).
4. Se sucesso == 1: extrair arquivo_base64, decodificar Base64; extrair nome_arquivo e definir o nome do arquivo decodificado exatamente como recebido (não duplicar .workout).
5. Salvar em iCloud Drive/Atalhos (ou local, conforme o iOS), perguntar onde salvar desativado; abrir arquivo salvo no app padrão.
6. Confirmar Adicionar ao Apple Watch na interface do iOS. Caso contrário, mostrar erro e parar.
O gatilho manual é suficiente; o procedimento não inicia o exercício automaticamente. Não há exclusão automática dos planos antigos implementada: remova os planos personalizados no Fitness/Watch manualmente, preservando o histórico concluído.
