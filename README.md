# Caderno de Carga + Saúde Biométrica

Projeto pessoal de engenharia de dados para acompanhar musculação, corrida, recuperação e evolução física com Apple Watch, Google Drive, Apps Script e uma interface web mobile. Este repositório reúne uma versão sanitizada do código existente: sem registros pessoais, credenciais, IDs de Drive ou URLs de implantação privadas.

## Comece aqui

Requisitos do teste local: Node.js 20+ e Python 3.10+. Não há dependências npm de terceiros.

```sh
npm test
npm run demo
# abra http://127.0.0.1:8080
```

A demonstração usa dados fictícios, não é uma instalação conectada. O ZIP de exemplo é gerado localmente pelo script abaixo; não é versionado. Para testar a composição Silver local:

```sh
python scripts/make_demo.py
python scripts/p02_incremental.py --zip examples/AppleHealth_2025-02-04_08-00-00.zip --source-id demo --out /tmp/saude-demo
npm run build
```

## Arquitetura

```mermaid
flowchart TD
  W[Apple Watch / Apple Health] --> A[Atalho iOS + exportador JSON]
  A --> API[API de ingestão com token]
  API --> DRIVE[Google Drive privado]
  C[Caderno de Carga PWA] --> S[Worker autenticado]
  S --> D[API Apps Script HMAC]
  D --> DRIVE
  DRIVE --> P02[P02 — Bronze / Silver / Gold]
  P02 --> P03[P03 — Indicadores]
  P03 --> P04[P04 — resumos determinísticos]
  P04 --> D
  D --> S
  S --> C
  P04 --> IA[Relatórios e revisão com IA]
  IA --> PL[Plano aprovado .workout]
  PL --> P09[P09 — API com token]
  P09 --> AT[Atalho de importação]
  AT --> W
```

O P02 preserva origem e revisões, o P03 calcula indicadores e o P04 publica resumos compactos para reduzir processamento repetido. O Caderno registra séries, cargas, repetições, sessões e cardio; pode trabalhar localmente e sincronizar com Drive. A IA é uma camada opcional de análise e planejamento, não precisa participar do cálculo diário.

## Conteúdo

| Caminho | Função |
|---|---|
| dist/ | Caderno PWA v24 e dashboard de saúde, frontend |
| worker/ | APIs, autenticação, assinatura HMAC e template Apps Script |
| drizzle/ | Migrações SQL de configuração e visitas |
| apps-script/biometria/ | P02 1.2.6, P03 3.0.2, P04 4.0.1-rc1 e bootstrap novo |
| apps-script/apple-health-ingress/ | API de entrada ZIP |
| apps-script/treinos-aprovados/ | P09 — último treino aprovado |
| apps-script/caderno-api/ | P10 — API legada sanitizada, alternativa ao template atual |
| scripts/ | Build, demo, processamento incremental local e geração de exemplo |
| tests/ | Testes automatizados |
| examples/ | Fixtures sintéticas |
| shortcuts/ | Passo a passo de reconstrução dos Atalhos iOS |
| docs/ | Implantação, indicadores, automações e segurança |

## Instalação real

Siga [instalação](docs/INSTALACAO.md), [Atalhos](shortcuts/README.md), [indicadores](docs/INDICADORES.md), [automações](docs/AUTOMACOES.md) e [segurança](docs/SEGURANCA.md). Para o dashboard conectado, use um gateway de identidade confiável: **não exponha o Worker sem autenticação**. O adaptador opcional Cloudflare Access valida JWT; a configuração Sites preserva o gateway original..

O pipeline foi concebido para serviços gratuitos dentro das respectivas cotas. Hardware, exportador iOS, hospedagem e automações podem ter requisitos próprios e custos conforme conta/provedor.

**Limites da versão distribuída:** nenhuma conta externa foi implantada ou validada nesta distribuição. São fornecidos os fontes e os passos de reconstrução; não estão incluídos atalhos assinados do iOS, aplicativo exportador de terceiros, arquivos .workout proprietários, histórico biométrico, relatórios médicos ou dados pessoais. A metodologia P03 executável é o código de cálculo; configurações pessoais e estudos experimentais adicionais que não tinham fonte verificável (por exemplo, o ICR separado) não são reproduzidos como se estivessem implementados. Os indicadores são experimentais e não substituem avaliação médica.

## Licença

O código próprio deste projeto está disponível sob a [licença MIT](LICENSE). Você pode usar, modificar e redistribuir o código, inclusive comercialmente, desde que preserve o aviso de copyright e a licença. O software é fornecido sem garantias.

Componentes e materiais de terceiros permanecem sujeitos às respectivas condições; consulte [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
