<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Oracle readings are saved server-side with the admin client after generation; only users with the admin role (user_roles + has_role) can read them — visitors are anonymous.
- Owner pages live under _authenticated/ (ssr:false gate) with sign-in at /auth.

- Free palm-photo reading lives on the spiritual Oracle page; paid concrete readings and inspection records live under Spall, keeping the two domains separate.
- Palm upload validation is shared between the browser and server so supported formats and size limits stay aligned.

- Spall reading charges and refunds use idempotent database functions so duplicate requests cannot double-charge or double-refund.
- Spall workspace snapshots and photo readings are private to the signed-in account; the local store is only a working copy.
- Spall AI uses request-local server-only Responses helpers and durable access-block state to prevent repeated denied calls.
- Oracle and Palm use the Lovable AI Gateway SDK in a server-only helper; parse structured output only after stream completion to keep incomplete or filtered responses out of displayed and saved readings.
