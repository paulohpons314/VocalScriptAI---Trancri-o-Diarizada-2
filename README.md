# Transcrição & Diarização de Áudio 🎙️✨

Um aplicativo web moderno e interativo para transcrição e diarização de áudio (separação e identificação de palestrantes). Ele permite carregar arquivos reais de áudio ou utilizar exemplos demonstrativos, oferecendo sincronização em tempo real entre o áudio e o texto, edição rápida, assistente de Inteligência Artificial para resumos e análises, e exportação em múltiplos formatos.

---

## 🚀 Principais Recursos

- **🎙️ Upload de Áudio e Exemplos de Demonstração**:
  - Suporte a arquivos de áudio nos formatos `MP3`, `WAV`, `M4A` e `OGG`.
  - Exemplos pré-carregados com diarização automática para testes rápidos.

- **👥 Diarização de Palestrantes**:
  - Identificação e diferenciação visual de falantes (ex: *Palestrante 1*, *Dra. Renata*, etc.).
  - Opção para renomear e personalizar os nomes dos participantes na transcrição.

- **🔊 Sincronização e Reprodução Interativa**:
  - **Clique 1x em qualquer frase**: O áudio pula instantaneamente para a posição correspondente e começa a tocar a partir dali.
  - **Sintetizador Web Speech**: Narração com tom e velocidade diferenciados para cada palestrante nos exemplos demonstrativos.
  - **Destaque Dinâmico (Roll-up)**: Acompanhamento em tempo real da frase sendo falada durante a reprodução.

- **↕️ Arraste-e-Solte (Drag & Drop)**:
  - Reordenação rápida de blocos de fala arrastando a caixa pelo ícone lateral.

- **🎛️ Painel Flutuante de Controles**:
  - Ajuste de velocidade de reprodução (`0.75x`, `1.0x`, `1.25x`, `1.5x`, `2.0x`).
  - Botão de atalho para ocultar ou exibir o painel de controles.
  - Atalhos rápidos para inserir novas falas ou abrir o assistente de IA.

- **⌨️ Atalho Global de Teclado**:
  - Pressione a tecla **`Espaço`** a qualquer momento para dar **Play** ou **Pause** na reprodução do áudio.

- **✏️ Modo Editor de Transcrição**:
  - Clique duplo em uma frase ou selecione **Editar** para ajustar o texto e atribuir falantes com facilidade.

- **🤖 Assistente com IA (Gemini)**:
  - Gere resumos, extraia pontos principais, liste tarefas de ação ou tire dúvidas sobre a transcrição.

- **📄 Exportação Flexível**:
  - Exportação da transcrição formatada em **PDF** ou **TXT**, com ou sem marcações de tempo (*timestamps*).

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Estilização**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animações**: [Motion](https://motion.dev/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **Backend**: Node.js com [Express](https://expressjs.com/)
- **Inteligência Artificial**: SDK [@google/genai](https://www.npmjs.com/package/@google/genai)
- **Exportação de PDF**: [jsPDF](https://github.com/parallax/jsPDF)
- **Build & Server**: [Vite](https://vitejs.dev/) + [esbuild](https://esbuild.github.io/)

---

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **npm** ou **bun**

### Passos
1. **Clone o repositório**:
   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd <NOME_DO_DIRETORIO>
   ```

2. **Instale as dependências**:
   ```bash
   npm install
   ```

3. **Configure as Variáveis de Ambiente**:
   Crie um arquivo `.env` na raiz do projeto (baseado em `.env.example`):
   ```env
   GEMINI_API_KEY=sua_chave_api_aqui
   ```

4. **Inicie o Servidor de Desenvolvimento**:
   ```bash
   npm run dev
   ```
   Acesse a aplicação em [http://localhost:3000](http://localhost:3000).

---

## 📜 Scripts Disponíveis

- `npm run dev`: Inicia o servidor de desenvolvimento Express + Vite.
- `npm run build`: Compila o cliente Vite e empacota o servidor Express para produção.
- `npm run start`: Inicia a aplicação em modo de produção (`dist/server.cjs`).
- `npm run lint`: Executa a verificação de tipos com o TypeScript (`tsc --noEmit`).

---

## 💡 Dicas de Uso & Atalhos

| Ação | Como Executar |
| :--- | :--- |
| **Play / Pause** | Pressione a tecla `Espaço` no teclado |
| **Tocar a partir de uma frase** | Clique 1x no texto da frase desejada |
| **Editar frase / palestrante** | Clique 2x na frase ou clique no botão `Editar` |
| **Reordenar caixas de fala** | Arraste a caixa usando o ícone `⋮⋮` à esquerda |
| **Ocultar / Mostrar painel** | Clique no botão `Painel de Controles` no cabeçalho ou no `X` do painel |

---

## 📄 Licença

Este projeto é disponibilizado para uso livre e aprendizado.
