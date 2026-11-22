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

- Free palm-photo reading lives on the spiritual Oracle page; Spall photos remain inspection annotations, keeping the two domains separate.
- Palm upload validation is shared between the browser and server so supported formats and size limits stay aligned.
