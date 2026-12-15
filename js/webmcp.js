/* WebMCP: expõe consultas públicas da Arte3D a agentes de IA no navegador. Nenhuma ferramenta envia mensagens. */
(function () {
  "use strict";
  var contexto = navigator.modelContext;
  if (!contexto || typeof contexto.registerTool !== "function") return;

  var SITE = {
    url: "https://arte3dcv.com.br",
    whatsapp: "5582996324195",
    contato: {
      nome: "Arte3D",
      telefone: "(82) 99632-4195",
      email: "contato@arte3d.com.br",
      endereco: "R. União dos Palmares, 63 - Planalto, Arapiraca - AL, 57308-210",
      horario: "Segunda a sexta, das 8h às 18h",
      instagram: "https://www.instagram.com/arte3dcv/"
    },
    servicos: [
      { nome: "Impressão em Lona", descricao: "Banners, faixas e lonas de alta qualidade para eventos e fachadas.", url: "/#servicos" },
      { nome: "Adesivos Automotivos", descricao: "Adesivos decorativos, perfurados e envelopamento total para veículos.", url: "/#servicos" },
      { nome: "Fachadas", descricao: "Fachadas comerciais de ACM, letreiros em 3D e placas luminosas.", url: "/#servicos" },
      { nome: "Impressão em grande formato", descricao: "Adesivos grandes, backdrops, totens e displays.", url: "/#servicos" }
    ]
  };

  function resposta(dados) {
    return { content: [{ type: "text", text: JSON.stringify(dados) }] };
  }
  var vazio = { type: "object", properties: {}, additionalProperties: false };

  contexto.registerTool({
    name: "listar_servicos",
    description: "Lista os serviços de comunicação visual da Arte3D, com descrição e link.",
    inputSchema: vazio,
    execute: async function () {
      return resposta(SITE.servicos.map(function (s) {
        return { nome: s.nome, descricao: s.descricao, url: SITE.url + s.url };
      }));
    }
  });

  contexto.registerTool({
    name: "obter_contato",
    description: "Retorna telefone, WhatsApp, e-mail, endereço e horário de atendimento da Arte3D.",
    inputSchema: vazio,
    execute: async function () {
      return resposta(SITE.contato);
    }
  });

  contexto.registerTool({
    name: "iniciar_orcamento",
    description: "Prepara um link de WhatsApp com a mensagem de orçamento para a pessoa revisar. Não envia a mensagem.",
    inputSchema: {
      type: "object",
      properties: {
        servico: { type: "string", minLength: 1, description: "Serviço desejado." },
        detalhes: { type: "string", description: "Medidas, material, local ou prazo (opcional)." }
      },
      required: ["servico"],
      additionalProperties: false
    },
    execute: async function (args) {
      var servico = args && typeof args.servico === "string" ? args.servico.trim() : "";
      var detalhes = args && typeof args.detalhes === "string" ? args.detalhes.trim() : "";
      if (!servico) return resposta({ erro: "Informe o serviço desejado." });
      var texto = "Olá! Gostaria de um orçamento de " + servico + "." + (detalhes ? " " + detalhes : "");
      return resposta({ link: "https://wa.me/" + SITE.whatsapp + "?text=" + encodeURIComponent(texto) });
    }
  });
})();
