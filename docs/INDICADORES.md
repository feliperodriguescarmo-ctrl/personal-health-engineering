# Indicadores (P03 v3.0.2)
As fórmulas autoritativas estão em apps-script/biometria/Code.gs, funções *3. P04 apenas compacta/trata execução. Valores ausentes recebem null; a confiança depende de cobertura. Os escores não são clinicamente validados. Não usar para diagnóstico de ansiedade, doença ou autorização de exercício.

| Sigla | Interpretação |
|---|---|
| SSB | Score de saúde biométrica, composto mensal com dimensões e tetos por baixa atividade/cobertura |
| SRF | Score de recuperação fisiológica, maior é melhor; VFC, frequência cardíaca de repouso, sono e frequência respiratória |
| ICD | Índice de confiabilidade dos dados; cobertura do relógio, sono e biometria |
| IEF-H | Índice de estresse fisiológico histórico, maior representa maior desvio desfavorável da referência histórica |
| IEF-A | Índice de estresse fisiológico adaptativo, usa referência móvel de até 90 dias |
| IAA | Indicador experimental de ativação fisiológica associada a ansiedade; não mede ansiedade clínica |
| EC | Eficiência cardiovascular (m/batimento): 60 × distância em metros / (segundos × FC média) |
| EC2 | EC dos segmentos do 2º km em diante; requer splits válidos |
| RC1 | Queda da FC após 1 min de recuperação, se amostras temporais adequadas |
| VFC | Variabilidade da FC (SDNN, ms nos dados Apple) |
| VO2 | Estimativa de VO₂máx do dispositivo, não medida de laboratório |

## Pontuação e referência
Os desvios são normalizados por uma penalidade limitada a 0–100. SRF pondera complementos dos desvios de VFC, FCR, sono e FR (35/30/20/15); IEF pondera respectivas penalidades (40/30/20/10). IAA usa VFC, FCR, fração de janelas com FC elevada em repouso, FR, fragmentação e FC noturna (30/20/25/10/10/5). ICD usa cobertura horária, sono, VFC/FCR, FR/SpO2 e presença VO2 (40/25/20/10/5). As funções de escore exigem cobertura mínima (normalmente 75% do peso); os escores fisiológicos diários exigem 8h com dados de FC. A referência histórica requer pelo menos 30 observações válidas para cada métrica. Consulte physiological3, iaa3, icd3, ssb3 e limits3 para regras completas e tetos.
EC2 não é energia metabólica real: mede distância por batimento, e não permite comparação irrestrita entre condições de calor, elevação, velocidade, esteira e treino de força. O P03 inclui cálculos de corrida e carga de musculação (volume de séries e session RPE), com validações próprias.
