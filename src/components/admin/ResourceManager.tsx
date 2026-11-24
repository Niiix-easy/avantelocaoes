import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

/* Loosely typed access: the manager works over many tables from config. */
type Row = Record<string, unknown> & { id: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as unknown as { from: (t: string) => any; rpc: (f: string, a?: Record<string, unknown>) => any };

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "bool" | "select" | "ref" | "user";
  options?: string[];
  ref?: { table: string; label: string };
  required?: boolean;
  hideInList?: boolean;
};

export const selectCls = "flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm";
export const human = (s: unknown) => String(s ?? "").replace(/_/g, " ");
const fmt = (f: Field, v: unknown, refs: Record<string, Record<string, string>>) => {
  if (v === null || v === undefined || v === "") return "—";
  if (f.type === "bool") return v ? "Sim" : "Não";
  if (f.type === "date") return new Date(`${String(v).slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR");
  if (f.type === "number" && /valor|preco|custo|frete|base|repasse|comissao$/.test(f.name)) return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  if (f.type === "ref" || f.type === "user") return refs[f.name]?.[String(v)] ?? "—";
  return human(v);
};

function useRefs(fields: Field[]) {
  const refFields = fields.filter((f) => f.type === "ref" || f.type === "user");
  return useQuery({
    queryKey: ["refs", refFields.map((f) => f.ref?.table ?? "profiles").join(",")],
    queryFn: async () => {
      const out: Record<string, Record<string, string>> = {};
      for (const f of refFields) {
        const table = f.type === "user" ? "profiles" : f.ref!.table;
        const lbl = f.type === "user" ? "nome" : f.ref!.label;
        const { data } = await db.from(table).select(`id, ${lbl}`).limit(1000);
        out[f.name] = Object.fromEntries(((data ?? []) as Row[]).map((r) => [r.id, String(r[lbl] ?? r.id.slice(0, 8))]));
      }
      return out;
    },
  });
}

export function ResourceManager({ table, title, fields, defaults = {}, scope, rowActions, canDelete = true, intro, readOnly = false }: {
  table: string; title: string; fields: Field[]; defaults?: Record<string, unknown> | undefined;
  scope?: Record<string, unknown>; rowActions?: (r: Row) => ReactNode; canDelete?: boolean; intro?: ReactNode; readOnly?: boolean;
}) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [filter, setFilter] = useState("");
  const key = ["admin", table, scope];
  const rows = useQuery({ queryKey: key, queryFn: async () => {
    let q = db.from(table).select("*").order("created_at", { ascending: false }).limit(500);
    for (const [k, v] of Object.entries(scope ?? {})) q = q.eq(k, v);
    const { data, error } = await q; if (error) throw error; return (data ?? []) as Row[];
  } });
  const refs = useRefs(fields).data ?? {};
  const save = useMutation({
    mutationFn: async (values: Record<string, unknown>) => {
      const payload = { ...values, ...scope };
      const res = editing && editing !== "new" ? await db.from(table).update(payload).eq("id", editing.id) : await db.from(table).insert(payload);
      if (res.error) throw res.error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin"] }); setEditing(null); toast.success("Salvo"); },
    onError: (e: { message?: string }) => toast.error(e.message ?? "Falha ao salvar"),
  });
  const del = async (id: string) => {
    if (!confirm("Excluir este registro?")) return;
    const { error } = await db.from(table).delete().eq("id", id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ["admin"] });
  };
  const listFields = fields.filter((f) => !f.hideInList).slice(0, 6);
  const visible = useMemo(() => {
    const t = filter.toLowerCase();
    return (rows.data ?? []).filter((r) => !t || listFields.some((f) => fmt(f, r[f.name], refs).toLowerCase().includes(t)));
  }, [rows.data, filter, refs, listFields]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-primary">{title} <span className="text-base font-normal text-muted-foreground">({rows.data?.length ?? 0})</span></h2>
        <div className="flex gap-2">
          <Input placeholder="Filtrar…" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-48" />
          {!readOnly && <Button variant="cta" onClick={() => setEditing("new")}><Plus />Novo</Button>}
        </div>
      </div>
      {intro}
      {editing && <RecordForm fields={fields} initial={editing === "new" ? defaults : editing} refs={refs} onCancel={() => setEditing(null)} onSave={(v) => save.mutate(v)} saving={save.isPending} />}
      {rows.isLoading ? <p className="text-muted-foreground">Carregando…</p> : visible.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">Nenhum registro.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr>{listFields.map((f) => <th key={f.name} className="px-3 py-2.5 font-semibold">{f.label}</th>)}<th className="px-3 py-2.5" /></tr>
            </thead>
            <tbody className="divide-y">
              {visible.map((r) => (
                <tr key={r.id} className="align-top">
                  {listFields.map((f) => <td key={f.name} className="px-3 py-2.5 capitalize-first">{f.name === "status" ? <Badge variant="secondary" className="capitalize">{human(r[f.name])}</Badge> : fmt(f, r[f.name], refs)}</td>)}
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    {rowActions?.(r)}
                    {!readOnly && <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => setEditing(r)}><Pencil /></Button>}
                    {canDelete && !readOnly && <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => del(r.id)}><Trash2 /></Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function RecordForm({ fields, initial, refs, onCancel, onSave, saving }: {
  fields: Field[]; initial: Record<string, unknown>; refs: Record<string, Record<string, string>>;
  onCancel: () => void; onSave: (v: Record<string, unknown>) => void; saving: boolean;
}) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const out: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === "bool") { out[f.name] = fd.get(f.name) === "on"; continue; }
      const raw = String(fd.get(f.name) ?? "").trim();
      out[f.name] = raw === "" ? null : f.type === "number" ? Number(raw.replace(",", ".")) : raw;
    }
    onSave(out);
  };
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border-2 border-accent/40 bg-card p-5 shadow-card sm:grid-cols-2 lg:grid-cols-3">
      {fields.map((f) => {
        const v = initial[f.name];
        const dv = v === null || v === undefined ? "" : String(v);
        return (
          <div key={f.name} className={f.type === "textarea" ? "space-y-1.5 sm:col-span-2 lg:col-span-3" : "space-y-1.5"}>
            <Label htmlFor={`f-${f.name}`}>{f.label}{f.required && " *"}</Label>
            {f.type === "textarea" ? <Textarea id={`f-${f.name}`} name={f.name} defaultValue={dv} required={f.required} />
              : f.type === "bool" ? <input id={`f-${f.name}`} type="checkbox" name={f.name} defaultChecked={Boolean(v)} className="block h-5 w-5 accent-accent" />
              : f.type === "select" ? <select id={`f-${f.name}`} name={f.name} defaultValue={dv} required={f.required} className={`${selectCls} capitalize`}>{!f.required && <option value="">—</option>}{f.options!.map((o) => <option key={o} value={o}>{human(o)}</option>)}</select>
              : f.type === "ref" || f.type === "user" ? <select id={`f-${f.name}`} name={f.name} defaultValue={dv} required={f.required} className={selectCls}><option value="">—</option>{Object.entries(refs[f.name] ?? {}).map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
              : <Input id={`f-${f.name}`} name={f.name} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} step="any" defaultValue={f.type === "date" ? dv.slice(0, 10) : dv} required={f.required} />}
          </div>
        );
      })}
      <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
        <Button type="submit" variant="cta" disabled={saving}>{saving ? "Salvando…" : "Salvar"}</Button>
        <Button type="button" variant="ghost" onClick={onCancel}><X />Cancelar</Button>
      </div>
    </form>
  );
}
