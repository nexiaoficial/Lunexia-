# Segurança da Lunexia 🌙

Criadora: **Amanda Ashiley**. © 2026 Lunexia · Todos os direitos reservados.
Endereço oficial: https://lunexiaoficial.github.io/Lunexia-/

A Lunexia é um **site estático** (GitHub Pages) com **nuvem opcional**
(Firebase Spark/grátis, v130): por padrão contas, projetos e configurações
ficam no navegador de cada pessoa; quem entra na Nuvem Lunexia sincroniza
projetos concluídos, rascunhos explicitamente salvos e perfil/configurações
entre aparelhos. Sem a configuração pública em `config.js`, a nuvem fica
desligada e nada sai do aparelho. Este documento diz, com franqueza, o que está
protegido de verdade, o que só existe com um servidor no futuro e como
recuperar o site se algo der errado.

## Nuvem Firebase (v130)

- Login Google ou e-mail/senha pelo Firebase Authentication; dados no
  Firestore em `users/{uid}/...`, com regras em `firestore.rules` para cada
  cliente acessar só os próprios dados. **As regras precisam estar publicadas
  no Console** antes de ativar a configuração.
- Local-first: o aparelho grava primeiro; sem internet, a sincronização fica
  em fila. Conflito entre aparelhos nunca apaga — a versão local vira cópia
  "(conflito neste aparelho)".
- Nunca sincroniza: senha local, código de recuperação, chave do aparelho,
  palavra-chave da criadora. Cota inicial de 20 MB por conta; projeto acima
  de 8 MB ou acima da cota fica só no aparelho, com aviso na tela.
- A configuração Web do Firebase em `config.js` é pública por natureza;
  nenhum segredo administrativo vai para o site. Plano Spark, sem cartão e
  sem ativar cobrança.

## O que a v129/v130 protege de verdade

- **HTTPS** do GitHub Pages, com `upgrade-insecure-requests` na CSP.
- **CSP + referrer** nas páginas (`app.html`, `index.html`, `privacy.html`,
  `terms.html`, `image-editor.html`): origens limitadas por tipo de recurso,
  `object-src 'none'`, `base-uri 'self'`. Como o GitHub Pages não permite
  cabeçalhos HTTP próprios, a CSP vai em meta tag; `frame-ancestors` em meta
  é ignorado pelos navegadores, então a proteção contra incorporação em
  outro site e contra cópia fora do domínio oficial é feita pelo
  `security.js`. Se um dia houver hospedagem com cabeçalhos (ex.: Netlify),
  o `netlify.toml` já traz HSTS, `nosniff`, referrer, permissões e
  `frame-ancestors`.
  - Limite honesto: `script-src`/`style-src` ainda incluem `'unsafe-inline'`
    porque a interface usa estilos e ações inline; removê-los exige uma
    refatoração grande e está no plano futuro. O restante da CSP continua
    valendo.
- **Senhas locais com PBKDF2-HMAC-SHA256** (600 mil iterações, salt
  aleatório de 16 bytes) para conta local, código de recuperação,
  palavra-chave da área reservada e proteção de documento. Registros
  antigos são reforçados no próximo acesso correto. Sem WebCrypto, a
  criação de senha nova falha fechada em vez de usar hash fraco.
- **Criptografia local AES-256-GCM** dos dados pessoais parados no
  navegador (`secure-storage.js`), com nomes de registro opacos.
  Limite honesto: a chave fica no mesmo aparelho/navegador; isso protege
  contra leitura casual e cópia sem a chave, mas **não** substitui a senha
  do aparelho e não protege contra navegador já desbloqueado.
- **Validação e sanitização** de entradas, arquivos, anexos e links:
  allowlist de HTML do editor (`doc-tools.js`), escape em todas as
  superfícies, URLs só https/mailto/tel/âncora (http é promovido),
  imagens só raster (PNG/JPG/WebP/GIF/BMP — SVG de fora não entra),
  limites de tamanho/tipo em importações (documento 5 MB, planilha 10 MB
  com teto de abas/linhas/colunas/células, PDF 25 MB com assinatura
  `%PDF-`, anexo do chat 8 MB com limites anti zip-bomb), CSV protegido
  contra injeção de fórmula, `.eml` sem injeção de cabeçalho e fórmula de
  planilha sem `eval`/`Function`.
- **Limite local progressivo de tentativas** em login, recuperação de
  senha, palavra-chave reservada e desproteção de documento: 5 falhas
  livres, depois espera crescente até 5 minutos; sucesso zera. É uma
  trava **neste navegador/aparelho** — sem servidor não existe trava
  global por IP/conta.
- **Sessão com expiração**: no máximo 30 dias e bloqueio após 4 horas sem
  uso; área reservada bloqueia após 10 minutos sem uso e a entrada dela
  não aparece para clientes. Sair recarrega a página e limpa a memória.
  Projetos não são apagados ao expirar.
- **Migração versionada dos dados locais** (`lunexia.dataVersion.v1`):
  normaliza registros antigos preservando projetos; registro ilegível vai
  para quarentena sem apagar o original; se a migração falhar, ela tenta
  de novo na próxima abertura sem avançar a versão.
- **Backup conferido antes de importar**: esquema, quantidade, tamanho e
  cada registro são validados (inclusive se o registro criptografado abre
  neste aparelho) antes de qualquer troca; arquivo inválido não muda
  nada, e falha no meio volta ao estado anterior. A exportação **nunca**
  inclui a chave do aparelho. Limite honesto: como o backup é
  criptografado para este aparelho/navegador, a restauração funciona
  nele; backup portátil com senha da cliente é trabalho futuro.
- **Logs locais sem dados pessoais**: só códigos de evento
  (`login_fail`, `session_idle`, `import_rejected`…) e mensagens de erro
  com e-mail/URL/número/token removidos, guardados neste aparelho.
- **Integridade da versão**: `integrity.json` traz SHA-256 dos arquivos
  principais; a área reservada confere a versão publicada em silêncio.
- **Segredos fora do site**: nenhum segredo real no repositório. O Client
  ID do Google em `config.js` é público por natureza; client secret,
  chave de assinatura do aplicativo e senhas nunca entram no site.
  Varredura de segredos feita na árvore e no histórico do git na v129:
  nenhum achado além do Client ID público.

## Dependências externas (inventário)

Sem `package.json`/lockfile: o código é próprio, vendorizado no
repositório. Serviços externos, todos sem chave secreta:

| Serviço | Uso | Observação |
| --- | --- | --- |
| Google Identity Services (`accounts.google.com/gsi/client`) | Login com Google | Script do Google, muda sem aviso — SRI não se aplica. O token é conferido localmente (aud/iss/exp/e-mail verificado); sem servidor não há verificação de assinatura. |
| SheetJS/XLSX 0.20.3 (`cdn.sheetjs.com`) | Importar/exportar XLSX sob demanda | Versão fixa + SRI (`sha384`) + `crossorigin` + `referrerpolicy`. |
| Wikipedia / Wikimedia Commons / upload.wikimedia.org | Pesquisa e imagens da Lunia | Só o termo pesquisado sai do aparelho; URLs de retorno são validadas por host. |
| MyMemory (`api.mymemory.translated.net`) | Tradução pedida pela cliente | Só o texto a traduzir, com teto de tamanho e concorrência. |
| YouTube (nocookie) / Vimeo | Vídeo incorporado no documento | Só hosts oficiais de embed; CSP limita `frame-src`. |
| GoatCounter / Plausible | Contador de visitas **desativado** (vazio em `config.js`) | Na v129 os endereços saíram da CSP (menor privilégio). Ao ativar, liberar o endereço na CSP na mesma versão. Estatística só aparece com a área reservada desbloqueada. |
| WhatsApp / Instagram | Apenas links | Nenhum script de terceiros. |

## O que só existe com servidor (futuro, sem fingir)

Sem backend, a Lunexia **não** anuncia nem simula:

- MFA próprio da Lunexia (o login com Google usa a proteção da conta Google);
- rate limit de servidor/por IP e bloqueio global de conta;
- proteção contra SQL injection e CORS de API — não há API nem banco da
  Lunexia hoje; quando houver, consultas parametrizadas e CORS restrito
  são requisitos de nascimento;
- logs centrais, monitoramento em tempo real e alertas;
- controle de acesso empresarial real, sincronização entre aparelhos,
  e-mail profissional de verdade e cobrança automática (o plano
  empresarial atual é identificação local, dito com franqueza na tela);
- recuperação de senha por e-mail/SMS e revogação global de sessão;
- backup portátil criptografado com senha da cliente.

## Recuperação e rollback

1. **Antes de cada versão**, guardar uma cópia completa do site fora do
   repositório público (zip com data/versão) e conferir que ela abre.
2. **Voltar uma versão**: restaurar os arquivos da cópia anterior no
   repositório, subir o cache do `sw.js` para um nome novo (nunca reusar
   o da versão quebrada), regenerar `integrity.json` e publicar. O
   service worker é rede-primeiro para código/páginas, então a versão
   corrigida chega na recarga; o cache antigo é apagado na ativação.
3. **Conferir integridade**: comparar os SHA-256 de `integrity.json` com
   os arquivos publicados; divergência = arquivo trocado ou publicação
   incompleta.
4. **Conta/domínio comprometidos**: trocar a senha da conta GitHub e do
   e-mail da Lunexia, ativar verificação em duas etapas, revogar sessões
   e tokens, republicar a partir da cópia guardada e avisar as clientes
   pelo canal oficial. Nunca publicar segredo, chave de assinatura ou
   backup de dados de clientes para “resolver rápido”.
5. **Dados de uma cliente**: ficam no aparelho dela. Backup exportado em
   Configurações → Dados e armazenamento restaura no mesmo
   navegador/aparelho; limpar o navegador sem backup apaga os dados
   locais — por isso a tela de dados pede backup antes de trocar de
   aparelho.

## Como relatar um problema de segurança

Escreva para **lunexialunia@gmail.com** com o que você encontrou, sem
incluir senha de ninguém. Também há `/.well-known/security.txt`.

## Atualização automática v133

- Site/PWA: verifica `version.json` e o service worker ao abrir e no máximo a cada 5 minutos ao voltar ao foco/reconectar, além de de hora em hora. Recarrega no máximo uma vez por versão (trava persistente); se a versão não avançar, só mostra aviso dispensável por 6 horas, sem loop. Sem edição aberta, recarrega sozinho na versão nova; com rascunho/edição não salva, mostra aviso e só recarrega após confirmação.
- App Android: o shell carrega o site ao vivo, então conteúdo/funções do site atualizam sem APK novo. Mudança do próprio shell (ex.: login Google no WebView) exige APK novo instalado por cima; fora da Play Store não há atualização silenciosa do APK — o site avisa quando o shell está abaixo do mínimo (`minAndroidShell`).
- Login Google: Chrome/PWA usa popup aberto no toque; app Android 2.0+ usa redirect na mesma janela e libera somente o domínio Firebase Auth da Lunexia e as telas do Google. Shell antigo recebe aviso claro para atualizar ou usar e-mail/celular/Chrome.
