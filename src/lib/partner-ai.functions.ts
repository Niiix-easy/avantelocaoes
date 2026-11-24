import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type PartnerAnalysis = { resumo: string; pontos_fortes: string[]; riscos: string[]; perguntas: string[] };

export const analyzePartnerApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ texto: z.string().trim().min(20, "Texto muito curto").max(12000) }).parse(input))
  .handler(async ({ data, context }): Promise<{ ok: true; analise: PartnerAnalysis } | { ok: false; error: string }> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { ok: false, error: "Acesso restrito à administração." };
    const { generateResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "Você analisa cadastros de fornecedores de containers para a Avante Locações (locação e venda de containers no Brasil). Responda em português do Brasil. Use apenas as informações do texto; não invente dados. Resuma o perfil, aponte pontos fortes e riscos/lacunas, e sugira de 4 a 7 perguntas objetivas de acompanhamento para homologação (documentação, frota, condição dos containers, logística, região de atendimento, preços).",
        input: data.texto,
        text: { format: { type: "json_schema", name: "analise_parceiro", strict: true, schema: {
          type: "object", additionalProperties: false, required: ["resumo", "pontos_fortes", "riscos", "perguntas"],
          properties: {
            resumo: { type: "string" },
            pontos_fortes: { type: "array", items: { type: "string" } },
            riscos: { type: "array", items: { type: "string" } },
            perguntas: { type: "array", items: { type: "string" } },
          } } } },
      });
      const out = (res as { output?: { type?: string; content?: { type?: string; text?: string }[] }[] }).output ?? [];
      const text = out.flatMap((o) => (o.type === "message" ? o.content ?? [] : [])).filter((c) => c.type === "output_text").map((c) => c.text ?? "").join("");
      if (!text) return { ok: false, error: "O modelo não retornou uma análise." };
      return { ok: true, analise: JSON.parse(text) as PartnerAnalysis };
    } catch (e) {
      if (e instanceof GatewayError) {
        console.error("partner-ai", e.code, e.ids);
        if (e.httpStatus === 429) return { ok: false, error: "Muitas solicitações. Tente novamente em instantes." };
        if (e.httpStatus === 402) return { ok: false, error: "Créditos de IA esgotados no workspace." };
        return { ok: false, error: "Não foi possível gerar a análise agora." };
      }
      throw e;
    }
  });
