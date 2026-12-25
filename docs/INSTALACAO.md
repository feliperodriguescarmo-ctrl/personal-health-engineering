# Instalação em conta nova

## 1. Google Drive e motor
1. Crie um projeto independente em https://script.google.com/ com o runtime V8.
2. Copie Code.gs, P04.gs e Setup.gs de apps-script/biometria para esse mesmo projeto. Configure fuso America/Sao_Paulo (ou adapte todos os consumidores).
3. Execute inicializarProjeto(), concedendo acesso ao seu Drive. O setup gera pastas privadas, seis documentos P01 iniciais e propriedades. Não compartilhe o log de configuração.
4. Escolha em Propriedades do script uma faixa histórica representativa com pelo menos 30 dias válidos, exemplo P03_BASELINE_RANGE = ["2025-01-01","2025-02-04"] para a fixture. Sem uma baseline válida, o código retorna indicadores ausentes. Metas P3CFG são exemplos ajustáveis, não recomendação clínica. Não use a data fictícia para dados reais.
5. Para testar, gere o exemplo fictício localmente com `python scripts/make_demo.py` e envie somente examples/AppleHealth_2025-02-04_08-00-00.zip à pasta 01. Em seguida execute atualizarSilverP02() até CURRENT.json e os dias Silver estarem disponíveis. Verifique com diagnosticarP02() e validarP02(). Rode testarP03() e publicarP03(). A carga histórica de arquivos grandes possui processamento incremental; não force execuções simultâneas.
6. Execute p04InstalarParalelo(). Confira p04TestarTudo() e seu relatório; só rode p04Promover() se aprovado. Se houver falha, mantenha shadow e corrija; p04Rollback() restaura modo anterior. A instalação cria gatilhos; não os duplique manualmente. P04 trabalha com janela de tempo e cotas estimadas, não mede o consumo global da conta.
7. Execute obterConfiguracaoAPIs() após os arquivos reais de consumo existirem. Anote os IDs somente na sua conta. Isso gera as propriedades para os próximos projetos.

Os arquivos originais não devem ser editados; Bronze conserva bytes por hash. O banco cria Sistema/CURRENT.json, Gold/P03 - Indicadores/CURRENT-P03.json e Sistema/P04-Consumo. P04 também possui mecanismo de importação histórica virtual em formato próprio; ZIPs normais usam P02. Não confunda histórico virtual com o formato nativo XML da Apple.

## 2. Ingestão
Crie um segundo Apps Script, copie apps-script/apple-health-ingress/Code.gs. Adicione APPLE_FOLDER_ID e API_TOKEN nas propriedades (token aleatório de pelo menos 32 caracteres). Implante como Web App executando como proprietário, acesso necessário para o cliente iOS; a autorização do conteúdo é por token. Não publique o URL/token. Use POST JSON com nome, arquivo (base64) e token. O endpoint rejeita entradas inválidas e ZIP acima de 20 MB. Mesmo nome é tratado como duplicado. Verifique resposta JSON, não apenas status HTTP. Consulte shortcuts/README.md.

## 3. Caderno e dashboard
O frontend é uma PWA sem build de terceiros. Para desenvolvimento, rode npm run demo. Para hospedagem conectada, o Worker atual usa runtime compatível com Cloudflare Workers (fetch, crypto.subtle e D1) e pressupõe o cabeçalho de identidade oai-authenticated-user-email inserido exclusivamente por uma infraestrutura confiável. O projeto original rodava em Sites. O pacote acrescenta um adaptador opcional Cloudflare Access para verificação JWT server-side; em qualquer outra hospedagem implemente autenticação equivalente. Configure AUTH_MODE=cloudflare-access, ACCESS_ISSUER=https://SEU-TIME.cloudflareaccess.com e ACCESS_AUDIENCE=audience da aplicação Access; restrinja a política ao seu e-mail e proteja a rota inteira. Desabilite workers.dev e configure o domínio protegido. Para Sites, AUTH_MODE=trusted-sites-gateway somente se o gateway garantir a identidade e não existir acesso direto. Sem modo configurado, a API nega identidade. Detalhes em SEGURANCA.md. A demo local não usa esse cabeçalho.

1. Crie seu próprio banco D1 com as migrações drizzle/0000_visits.sql e 0001_drive_sync.sql. Configure o binding DB.
2. Defina no ambiente seguro do Worker: DRIVE_SYNC_FOLDER (ID do Caderno), DRIVE_SYNC_SECRET (aleatório >=32 caracteres), VISITS_OWNER_EMAIL (seu e-mail). Não coloque esses valores no Git.
3. npm run build gera dist/server/index.js; hospede este Worker e os assets integrados conforme o provedor. O arquivo hosting.example.json é apenas referência de projeto, não uma configuração de hospedagem universal.
4. Crie um terceiro Apps Script e copie worker/drive-apps-script.gs, preferencialmente usando a tela de configuração do Caderno que injeta o ID da pasta e segredo. Faça isso somente em sessão autenticada. Se for manual, substitua __FOLDER__ e __SECRET__ localmente; não versione o resultado. Propriedades adicionais: MANUAL_FOLDER_ID, P01_TRAINING_ID, P02_CURRENT_ID, P03_CURRENT_ID, P04_WEEKLY_ID, P04_MONTHLY_ID, P04_STATUS_ID. Use a saída de obterConfiguracaoAPIs().
5. Implante Web App executando como proprietário. No Caderno, cole o URL /exec desse Web App, valide a conexão (ping HMAC), importe/salve uma sessão fictícia e teste sincronização. Verifique que GET direto ao Apps Script não devolve dados pessoais.
6. O P10 em apps-script/caderno-api/ é uma variante anterior. Não combine os dois doPost; use o template atual para dashboard detalhado. O P10 conserva apenas o contrato histórico básico.

## 4. Treinos
Crie um quarto Apps Script, copie apps-script/treinos-aprovados/Code.gs. Propriedades: P09_FOLDER_ID e P09_TOKEN (aleatório). Execute p09Configurar() após ter um arquivo .workout de teste válido na pasta, de acordo com a convenção de nome. Implante como Web App e configure o atalho.

## 5. Checklist
- Originais privados e direito de acesso conferido.
- Testes locais, P02/P03/P04 de comissionamento e dashboard verificados em conta nova.
- Entradas sem token ou HMAC incorreto rejeitadas.
- Gatilhos únicos, trilhas de processamento e revisão recuperável.
- Ausência de dados aparece como ausente, não zero.
- Experimente exclusão somente de sessão fictícia; não apague histórico real.
- Revise cotas e permissões antes de usar dados reais.
