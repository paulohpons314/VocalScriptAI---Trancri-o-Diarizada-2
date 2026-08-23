# Transcrição & Diarização de Áudio 🎙️✨

Um aplicativo web moderno e interativo para transcrição e diarização de áudio (separação e identificação de palestrantes). Permite carregar arquivos reais de áudio ou utilizar exemplos demonstrativos, oferecendo sincronização em tempo real entre áudio e texto, edição com ditado por voz (microfone) e síntese de voz (TTS), histórico com desfazer/refazer, assistente de Inteligência Artificial para resumos e análises, e exportação em múltiplos formatos.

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

- **✏️ Modo Editor de Transcrição Avançado**:
  - **Controles de Áudio Integrados no Editor**: Escute o áudio geral ou o trecho específico diretamente dentro do editor enquanto corrige o texto.
  - **🎙️ Ditado por Voz (Microfone / STT)**: Fale no microfone para que o texto seja transcrito e inserido diretamente no campo de edição.
  - **🔊 Leitura com Síntese de Voz (TTS)**: Ouça a leitura do texto editado com a voz sintetizada correspondente ao palestrante.
  - **Restaurar Bloco**: Reverte as alterações do trecho para o texto original antes de salvar.

- **↩️ Histórico e Botão de Retornar (Desfazer / Refazer)**:
  - Botões dedicados de **Desfazer** e **Refazer** no cabeçalho para reverter modificações mal executadas.
  - Suporte a atalhos de teclado: **`Ctrl+Z`** (Desfazer) e **`Ctrl+Y`** ou **`Ctrl+Shift+Z`** (Refazer).

- **↕️ Arraste-e-Solte (Drag & Drop)**:
  - Reordenação rápida de blocos de fala arrastando a caixa pelo ícone lateral.

- **🎛️ Painel Flutuante de Controles Sempre Visível**:
  - Permanece acessível e utilizável mesmo durante o uso de modais e ferramentas de edição.
  - Ajuste de velocidade de reprodução (`0.5x`, `0.75x`, `1.0x`, `1.25x`, `1.5x`, `2.0x`).
  - Botão de atalho para ocultar ou exibir o painel de controles.

- **⌨️ Atalhos de Teclado**:
  - **`Espaço`**: Play / Pause do áudio.
  - **`Ctrl + Z`**: Desfazer última alteração da transcrição.
  - **`Ctrl + Y`** / **`Ctrl + Shift + Z`**: Refazer alteração da transcrição.

- **🤖 Assistente com IA (Gemini)**:
  - Gere resumos, extraia pontos principais, liste tarefas de ação ou tire dúvidas sobre a transcrição.

- **📄 Exportação Flexível & Download do Projeto**:
  - Exportação da transcrição formatada em **PDF** ou **TXT**.
  - Botão **`Baixar Projeto (.ZIP)`** para baixar todo o código-fonte em um único clique.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Estilização**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Animações**: [Motion](https://motion.dev/)
- **Ícones**: [Lucide React](https://lucide.dev/)
- **APIs de Voz**: Web Speech Recognition API (STT) e Web Speech Synthesis API (TTS)
- **Backend**: Node.js com [Express](https://expressjs.com/)
- **Inteligência Artificial**: SDK [@google/genai](https://www.npmjs.com/package/@google/genai)
- **Exportação de PDF**: [jsPDF](https://github.com/parallax/jsPDF)
- **Compactação ZIP**: [archiver](https://www.npmjs.com/package/archiver)
- **Build & Server**: [Vite](https://vitejs.dev/) + [esbuild](https://esbuild.github.io/)

---

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
- **Node.js** (versão 18 ou superior)
- **npm** ou **bun**

### Passos
1. **Clone o repositório ou extraia o `.zip`**:
   ```bash
   cd projeto-transcricao-audio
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

## 💡 Dicas de Uso & Atalhos

| Ação | Como Executar |
| :--- | :--- |
| **Play / Pause** | Pressione a tecla `Espaço` no teclado |
| **Desfazer Alteração** | Clique em `Desfazer` no cabeçalho ou pressione `Ctrl+Z` |
| **Refazer Alteração** | Clique em `Refazer` no cabeçalho ou pressione `Ctrl+Y` / `Ctrl+Shift+Z` |
| **Falar texto (Ditado por voz)** | Abra o Editor e clique em `Falar Texto (Microfone)` |
| **Ouvir texto (TTS)** | Abra o Editor e clique em `Ouvir Texto (TTS)` |
| **Ouvir áudio no editor** | Use a barra superior do editor para tocar o trecho específico ou áudio geral |
| **Tocar a partir de uma frase** | Clique 1x no texto da frase desejada |
| **Editar frase / palestrante** | Clique 2x na frase ou clique no botão `Editar` |
| **Reordenar caixas de fala** | Arraste a caixa usando o ícone `⋮⋮` à esquerda |

---

## 📄 Licença

Este projeto é disponibilizado para uso livre e aprendizado.
