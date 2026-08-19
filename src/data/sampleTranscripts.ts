import { TranscriptData } from "../types";

export const SAMPLE_MULTI_SPEAKER: TranscriptData = {
  title: "Entrevista - Inteligência Artificial e O Futuro do Trabalho",
  speakerMode: "multiple",
  durationSeconds: 145,
  summary: "Uma conversa esclarecedora sobre os impactos da inteligência artificial generativa na produtividade humana, ressaltando a importância do letramento digital e da diarização de áudios em processos corporativos e jornalísticos.",
  topics: [
    "Adoção de IA Generativa nas empresas",
    "Automatização de tarefas repetitivas",
    "Importância da precisão na diarização de áudio",
    "Perspectivas para o mercado de trabalho"
  ],
  keywords: ["Inteligência Artificial", "Diarização", "Transcrição", "Produtividade", "Sincronização"],
  segments: [
    {
      id: "seg_1",
      speaker: "Palestrante 1",
      timestamp: "00:00",
      startTime: 0,
      endTime: 18,
      text: "Sejam muito bem-vindos ao nosso podcast semanal. Hoje temos a honra de receber a Dra. Renata Alencar, especialista em tecnologia e inovação.",
      sentences: [
        {
          id: "s_1_1",
          text: "Sejam muito bem-vindos ao nosso podcast semanal.",
          startTime: 0,
          endTime: 6,
          timestamp: "00:00"
        },
        {
          id: "s_1_2",
          text: "Hoje temos a honra de receber a Dra. Renata Alencar, especialista em tecnologia e inovação.",
          startTime: 6,
          endTime: 18,
          timestamp: "00:06"
        }
      ]
    },
    {
      id: "seg_2",
      speaker: "Palestrante 2",
      timestamp: "00:18",
      startTime: 18,
      endTime: 42,
      text: "Muito obrigada pelo convite! É um prazer imenso estar aqui com vocês para debater um tema tão urgente quanto a automação inteligente. Acredito que a IA não veio para substituir profissionais, mas para amplificar a capacidade criativa das pessoas.",
      sentences: [
        {
          id: "s_2_1",
          text: "Muito obrigada pelo convite! É um prazer imenso estar aqui com vocês para debater um tema tão urgente quanto a automação inteligente.",
          startTime: 18,
          endTime: 30,
          timestamp: "00:18"
        },
        {
          id: "s_2_2",
          text: "Acredito que a IA não veio para substituir profissionais, mas para amplificar a capacidade criativa das pessoas.",
          startTime: 30,
          endTime: 42,
          timestamp: "00:30"
        }
      ]
    },
    {
      id: "seg_3",
      speaker: "Palestrante 1",
      timestamp: "00:42",
      startTime: 42,
      endTime: 68,
      text: "Com certeza, Dra. Renata. Um dos desafios que mais observamos no cotidiano de jornalistas e pesquisadores é a transcrição e diarização de reuniões extensas.",
      sentences: [
        {
          id: "s_3_1",
          text: "Com certeza, Dra. Renata.",
          startTime: 42,
          endTime: 48,
          timestamp: "00:42"
        },
        {
          id: "s_3_2",
          text: "Um dos desafios que mais observamos no cotidiano de jornalistas e pesquisadores é a transcrição e diarização de reuniões extensas.",
          startTime: 48,
          endTime: 68,
          timestamp: "00:48"
        }
      ]
    },
    {
      id: "seg_4",
      speaker: "Palestrante 2",
      timestamp: "01:08",
      startTime: 68,
      endTime: 105,
      text: "Exatamente! Ferramentas que permitem editar texto, sincronizar o áudio e separar a fala de cada palestrante reduzem em até oitenta por cento o tempo de edição final. Isso traz uma economia direta de recursos e maior precisão nos registros corporativos.",
      sentences: [
        {
          id: "s_4_1",
          text: "Exatamente! Ferramentas que permitem editar texto, sincronizar o áudio e separar a fala de cada palestrante reduzem em até oitenta por cento o tempo de edição final.",
          startTime: 68,
          endTime: 88,
          timestamp: "01:08"
        },
        {
          id: "s_4_2",
          text: "Isso traz uma economia direta de recursos e maior precisão nos registros corporativos.",
          startTime: 88,
          endTime: 105,
          timestamp: "01:28"
        }
      ]
    },
    {
      id: "seg_5",
      speaker: "Palestrante 1",
      timestamp: "01:45",
      startTime: 105,
      endTime: 145,
      text: "Excelente visão. Agradecemos muito a sua participação e esperamos ter você novamente em breve em nossos próximos episódios.",
      sentences: [
        {
          id: "s_5_1",
          text: "Excelente visão.",
          startTime: 105,
          endTime: 115,
          timestamp: "01:45"
        },
        {
          id: "s_5_2",
          text: "Agradecemos muito a sua participação e esperamos ter você novamente em breve em nossos próximos episódios.",
          startTime: 115,
          endTime: 145,
          timestamp: "01:55"
        }
      ]
    }
  ]
};

export const SAMPLE_SINGLE_SPEAKER: TranscriptData = {
  title: "Apresentação Técnica - Arquitetura de Sistemas Modernos",
  speakerMode: "single",
  durationSeconds: 90,
  summary: "Palestra técnica explicando princípios de arquitetura modular em aplicações web, focando em baixa latência e interfaces reativas.",
  topics: ["Arquitetura de software", "Modularidade", "Performance do frontend"],
  keywords: ["Modularidade", "React", "State Management", "Performance"],
  segments: [
    {
      id: "single_seg_1",
      speaker: "Palestrante 1",
      timestamp: "00:00",
      startTime: 0,
      endTime: 10,
      text: "Olá a todos. Nesta apresentação vamos abordar as melhores práticas para desenhar sistemas escaláveis.",
      sentences: [
        {
          id: "ss_1_1",
          text: "Olá a todos. Nesta apresentação vamos abordar as melhores práticas para desenhar sistemas escaláveis.",
          startTime: 0,
          endTime: 10,
          timestamp: "00:00"
        }
      ]
    },
    {
      id: "single_seg_2",
      speaker: "Palestrante 1",
      timestamp: "00:10",
      startTime: 10,
      endTime: 20,
      text: "Primeiramente, precisamos garantir que a separação de responsabilidades esteja clara em cada camada de código.",
      sentences: [
        {
          id: "ss_2_1",
          text: "Primeiramente, precisamos garantir que a separação de responsabilidades esteja clara em cada camada de código.",
          startTime: 10,
          endTime: 20,
          timestamp: "00:10"
        }
      ]
    },
    {
      id: "single_seg_3",
      speaker: "Palestrante 1",
      timestamp: "00:20",
      startTime: 20,
      endTime: 30,
      text: "Quando trabalhamos com transcrição de áudio em tempo real, o gerenciamento de estado precisa ser previsível.",
      sentences: [
        {
          id: "ss_3_1",
          text: "Quando trabalhamos com transcrição de áudio em tempo real, o gerenciamento de estado precisa ser previsível.",
          startTime: 20,
          endTime: 30,
          timestamp: "00:20"
        }
      ]
    },
    {
      id: "single_seg_4",
      speaker: "Palestrante 1",
      timestamp: "00:30",
      startTime: 30,
      endTime: 40,
      text: "Isso garante que a renderização do texto em formato roll-up acompanhe perfeitamente a reprodução sem engasgos.",
      sentences: [
        {
          id: "ss_4_1",
          text: "Isso garante que a renderização do texto em formato roll-up acompanhe perfeitamente a reprodução sem engasgos.",
          startTime: 30,
          endTime: 40,
          timestamp: "00:30"
        }
      ]
    },
    {
      id: "single_seg_5",
      speaker: "Palestrante 1",
      timestamp: "00:40",
      startTime: 40,
      endTime: 50,
      text: "Em conclusão, aplicar estes padrões reduz custos de manutenção e melhora a experiência final do usuário.",
      sentences: [
        {
          id: "ss_5_1",
          text: "Em conclusão, aplicar estes padrões reduz custos de manutenção e melhora a experiência final do usuário.",
          startTime: 40,
          endTime: 50,
          timestamp: "00:40"
        }
      ]
    }
  ]
};
