<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Avante Locações — architecture rules
- Public catalog reads go through `src/lib/public-data.functions.ts` server functions (publishable client) + query options in `src/lib/queries.ts`; SSR query hydration is wired in `src/router.tsx` — keep loader `ensureQueryData` + `useSuspenseQuery` pattern.
- Public forms (quotes, contact, partner applications) insert directly via browser client; RLS allows anon INSERT only, reads/updates are admin-only via `has_role`.
- Roles live in `public.user_roles` (`admin`/`parceiro`/`cliente`); signup trigger makes the very first user admin, everyone gets `cliente`.
- Products are created as drafts (`publicado=false`) and only appear publicly after an admin publishes them.
- Site chrome (Header/Footer) is rendered once in `__root.tsx`; page sections reuse `PageHero`/`Section`/`SectionTitle` from `src/components/site/PageHero.tsx`.

## Avante Locações — architecture rules
- Public catalog reads go through `src/lib/public-data.functions.ts` server functions (publishable client) + query options in `src/lib/queries.ts`; SSR query hydration is wired in `src/router.tsx` — keep the loader `ensureQueryData` + `useSuspenseQuery` pattern.
- Public forms (quotes, contact, partner applications) insert via the browser client; RLS allows anon INSERT only, reads/updates are admin-only via `has_role`.
- Roles live in `public.user_roles` (`admin`/`parceiro`/`cliente`); the signup trigger makes the very first user admin, everyone gets `cliente`.
- Products are created as drafts (`publicado=false`) and appear publicly only after an admin publishes them.
- Header/Footer render once in `__root.tsx`; pages reuse `PageHero`/`Section`/`SectionTitle` from `src/components/site/PageHero.tsx`.
- Back-office CRUD is config-driven: add modules to `src/components/admin/modules.tsx` rendered by `ResourceManager`; why: one tested UI for all management tables.
- Business transitions (accept proposal, direct hire, partner approval, unit status history, commissions, client notifications) live in SECURITY DEFINER SQL functions/triggers; why: clients and partners only get read RLS on operational tables.
- Social/WhatsApp/analytics come from the single-row `site_settings` table and render only when filled; why: never invent official contacts.
- Public form validation lives in `src/lib/form-validation.ts` and must mirror the INSERT RLS predicates on contact_messages/partner_applications; why: client errors match DB rejections and tests cover both.
- AI features call `@lovable.dev/ai-gateway` only inside admin-checked `requireSupabaseAuth` server functions (e.g. `partner-ai.functions.ts`); why: prompts and key stay server-side.
- In-app security check is the admin-only SQL function `admin_security_audit()`; why: catalog inspection needs SECURITY DEFINER with an explicit `has_role` check.
