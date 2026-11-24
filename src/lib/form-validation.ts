import { z } from "zod";

// Mirrors the database insert rules for public forms (contact_messages / partner_applications).
const email = z.string().trim().email("E-mail inválido").max(160);

export const contactSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(120),
  email,
  mensagem: z.string().trim().min(5, "Escreva sua mensagem").max(2000),
});

export const partnerSchema = z.object({
  razao_social: z.string().trim().min(2, "Informe a razão social").max(160),
  cnpj: z.string().trim().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, "CNPJ inválido"),
  responsavel: z.string().trim().min(2, "Informe o responsável").max(120),
  email,
  telefone: z.string().trim().min(8, "Telefone inválido").max(30),
  cidade: z.string().trim().min(2, "Informe a cidade").max(80),
  estado: z.string().length(2, "Selecione a UF"),
});
