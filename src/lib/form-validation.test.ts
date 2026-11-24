import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { contactSchema, partnerSchema } from "./form-validation";

const contato = { nome: "Maria Souza", email: "maria@empresa.com.br", mensagem: "Gostaria de um orçamento." };
const parceiro = { razao_social: "Containers MT Ltda", cnpj: "12.345.678/0001-90", responsavel: "João Lima", email: "joao@cmt.com.br", telefone: "(66) 99999-0000", cidade: "Sinop", estado: "MT" };

describe("formulário de contato", () => {
  it("aceita dados válidos", () => { expect(contactSchema.safeParse(contato).success).toBe(true); });
  it("rejeita e-mail inválido", () => { expect(contactSchema.safeParse({ ...contato, email: "maria" }).success).toBe(false); });
  it("rejeita nome com 1 letra", () => { expect(contactSchema.safeParse({ ...contato, nome: "M" }).success).toBe(false); });
  it("rejeita mensagem acima de 2000 caracteres", () => { expect(contactSchema.safeParse({ ...contato, mensagem: "a".repeat(2001) }).success).toBe(false); });
});

describe("cadastro de parceiro", () => {
  it("aceita dados válidos", () => { expect(partnerSchema.safeParse(parceiro).success).toBe(true); });
  it("rejeita CNPJ inválido", () => { expect(partnerSchema.safeParse({ ...parceiro, cnpj: "123" }).success).toBe(false); });
  it("rejeita UF com mais de 2 letras", () => { expect(partnerSchema.safeParse({ ...parceiro, estado: "MTT" }).success).toBe(false); });
  it("rejeita telefone curto", () => { expect(partnerSchema.safeParse({ ...parceiro, telefone: "123" }).success).toBe(false); });
});

// Live checks against the database rules: only invalid rows are sent, so nothing is stored.
const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;
describe.skipIf(!url || !key)("regras do banco (visitante)", () => {
  const db = createClient(url ?? "", key ?? "", { auth: { persistSession: false } });
  it("bloqueia contato com e-mail inválido", async () => {
    const { error } = await db.from("contact_messages").insert({ ...contato, email: "invalido" });
    expect(error?.code).toBe("42501");
  });
  it("bloqueia contato já marcado como lido", async () => {
    const { error } = await db.from("contact_messages").insert({ ...contato, lido: true });
    expect(error?.code).toBe("42501");
  });
  it("bloqueia parceiro com UF inválida", async () => {
    const { error } = await db.from("partner_applications").insert({ ...parceiro, estado: "MTT" });
    expect(error?.code).toBe("42501");
  });
  it("bloqueia parceiro já aprovado", async () => {
    const { error } = await db.from("partner_applications").insert({ ...parceiro, status: "aprovado" });
    expect(error?.code).toBe("42501");
  });
});
