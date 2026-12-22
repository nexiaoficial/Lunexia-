# Lunexia 2026 🌙

Plataforma integrada e 100% estática (GitHub Pages) para criar, editar, organizar e apresentar projetos em um único ambiente, em português, inglês e espanhol.

## Suíte Lunexia
Pacotes no estilo profissional próprio da Lunexia (lua azul/roxa, ícones brilhantes com órbita):
- **Documentos, Planilhas e Apresentações** — editores completos com exportação
- **Notas** — ideias, etiquetas e exportação Markdown
- **Tarefas** — planejador com prioridade, prazo e progresso
- **Formulários** — construtor de campos, pré-visualização, respostas e exportação CSV
- **E-mail** — modelos e mensagem pronta para abrir no aplicativo de e-mail (`.eml`)
- **Banco de dados** — registros, busca, colunas/linhas e exportação CSV
- **Design** — artes e capas com textos/formas arrastáveis, exportação PNG
- **Fotos** — enviar foto, filtros e ajustes, textos/formas, girar e exportar PNG
- **Vídeos** — estúdio de cenas animadas com prévia em canvas e exportação WebM (MediaRecorder, quando o navegador suporta)

Todos os projetos podem ser criados, editados, renomeados, duplicados, excluídos e reabertos, com salvamento automático no navegador. A área **Rascunhos** lista somente o que a pessoa salvou explicitamente como rascunho, com busca, filtros e marcar como concluído/reabrir.

## Lunia (assistente de IA)
A Lunia é a assistente visual da Lunexia dentro de `app.html`: converse em português, inglês ou espanhol e peça qualquer módulo da suíte — ela entende o pedido, pesquisa fontes públicas gratuitas (Wikipedia e Wikimedia Commons, sem chave), gera o conteúdo completo com fotos creditadas e referências e abre no editor certo. Também edita o projeto aberto por comando (expandir, resumir, traduzir, formalizar, corrigir, adicionar imagem/tabela/gráfico) e aprende preferências localmente por conta.

## Instalação / PWA
Abra `app.html` em um site servido por HTTPS (ou `localhost`) e toque em **Instalar aplicativo** quando o botão aparecer (no iPhone: Compartilhar → Adicionar à Tela de Início). Layout responsivo celular/tablet/computador com navegação inferior no celular, tema visual da foto de perfil da Lunia, seção de Novidades, modelos prontos clicáveis, tour de boas-vindas e dica do dia. Manifesto em `manifest.json`, cache offline em `sw.js` (rede primeiro, para não prender versão antiga).

## Limitações
Projetos ficam no navegador de cada pessoa (localStorage, sem sincronização). A Lunia é um motor local de intenção + pesquisa pública + síntese por modelos (não é IA generativa de nuvem; sem internet ela avisa e não inventa fontes). Exportação de vídeo em WebM depende de suporte do navegador a MediaRecorder.

## Documentos e Planilhas profissionais (novo)
- **Documentos (sistema tipo Word)**: página A4 com zoom (botões, Ctrl+roda e pinça), régua, margens/orientação, faixa de ferramentas completa (fonte, tamanho, cor, destaque, estilos, alinhamento, espaçamento, listas multinível), tabelas editáveis, imagens, links, cabeçalho/rodapé, número de página, quebra de página, localizar/substituir, sumário clicável, modelos (Padrão, Acadêmico ABNT, Relatório, Currículo, Carta), importar .txt/.md/.html, exportar .doc/HTML e imprimir/PDF.
- **Planilhas (sistema tipo Excel)**: grade 100×26, seleção de intervalo/linha/coluna, barra de fórmulas, copiar/colar TSV, preencher, formatação completa (número/moeda/percentual/data, cores, bordas, quebra de texto), inserir/excluir linhas e colunas, mesclar, congelar painéis, filtro, ordenação, várias abas, gráficos (barras/linhas/pizza) com PNG, importar/exportar CSV e XLSX (biblioteca carregada sob demanda; sem internet, use CSV). Motor de fórmulas próprio (`sheet-engine.js`, sem eval) com funções em pt/en/es: SOMA, MÉDIA, SE, E/OU/NÃO, SOMASE, CONT.SE, PROCV, ÍNDICE/CORRESP, TEXTO, HOJE, ARRED e mais, recálculo em cadeia e erros honestos (#DIV/0!, #CICLO!…).
- **Celular de verdade**: letras legíveis (16px), navegação inferior, faixas de ferramentas roláveis com alvos de toque ≥44px, editores adaptados por aparelho, sem rolagem horizontal da página.

## Segurança
Veja [SECURITY.md](SECURITY.md) para as proteções reais da versão estática, seus limites honestos e o plano de recuperação/rollback.
