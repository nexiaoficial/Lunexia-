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

Todos os projetos podem ser criados, editados, renomeados, duplicados, excluídos e reabertos, com salvamento automático no navegador. A área **Rascunhos** lista os autosalvamentos recentes de todos os módulos, com busca, filtros e marcar como concluído/reabrir.

## Lunia (assistente de IA)
A Lunia é a assistente visual da Lunexia dentro de `app.html`: converse em português, inglês ou espanhol e peça qualquer módulo da suíte — ela cria a estrutura inicial localmente (sem API externa) e abre no editor certo.

## Instalação / PWA
Abra `app.html` em um site servido por HTTPS (ou `localhost`) e use a opção **Instalar aplicativo** do navegador. O manifesto está em `manifest.json` e o cache offline em `sw.js`.

## Limitações
Projetos ficam no navegador de cada pessoa (localStorage, sem sincronização). A IA é local e baseada em modelos. Exportação de vídeo em WebM depende de suporte do navegador a MediaRecorder.
