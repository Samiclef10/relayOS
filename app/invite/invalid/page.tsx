import Link from "next/link";

export default function InvalidInvitationPage() {
  return <main className="grid min-h-screen place-items-center px-5 py-10">
    <section className="w-full max-w-lg rounded-2xl border border-relay-line bg-relay-panel p-8">
      <div className="text-xs font-semibold uppercase tracking-[.18em] text-relay-mint">Workspace invitation</div>
      <h1 className="mt-3 text-2xl font-semibold">This invitation could not be accepted</h1>
      <p className="mt-3 text-sm leading-6 text-relay-muted">The invitation may have expired, been revoked, or been sent to a different email address. Sign in using the email address that received the invitation, or ask the workspace owner to send a new one.</p>
      <Link href="/login" className="mt-6 inline-flex rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink">Return to sign in</Link>
    </section>
  </main>;
}
