# RelayOS authentication email templates

These templates display the workspace name attached to an invitation.

In Supabase Dashboard, open Authentication, then Email Templates.

1. For **Invite user**, set the subject to: `You have been invited to {{ .Data.workspace_name }} on RelayOS` and paste `invite.html` as the body.
2. For **Magic Link**, set the subject to: `Your invitation to {{ .Data.workspace_name }} on RelayOS` and paste `magic_link.html` as the body.
3. Confirm that the Site URL is `https://relayos-iheetii.vercel.app`.
4. Add `https://relayos-iheetii.vercel.app/auth/confirm` to the allowed redirect URLs.

The invitation service writes `workspace_name` into auth user metadata before sending the relevant email. The metadata is used only for email display, never for authorization.

Keep the `{{ .ConfirmationURL }}` variable in the button link. It carries the one time Supabase verification token and the configured redirect destination.
