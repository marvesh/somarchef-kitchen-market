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

## Somarchef app structure
- Keep public shopping and order requests separate from protected owner tools, and enforce owner access in server/data policies rather than UI visibility alone; this keeps private inventory controls inaccessible to customers.

- Share storefront navigation, cart, and session state through ShopProvider so page changes preserve the order bag and only one auth subscriber runs.
- Store customer contact fields in owner-scoped profiles, with verified email retained in Auth, to avoid editable identity or privilege fields.
- Enforce catalog capacity with a database insert trigger as well as the dashboard control so direct uploads cannot bypass the limit.

- Checkout validates receipt bytes and external payment details on the server, stores receipts privately, and grants receipt links only through admin-scoped order reads; uploaded proof is never treated as verified payment.

- Keep homepage entrance and button motion in global CSS with a reduced-motion override; this avoids browser-only animation dependencies during rendering.
