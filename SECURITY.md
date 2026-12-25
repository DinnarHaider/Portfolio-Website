# Study security model

## Trust boundaries

All administrative page requests require a verified Supabase user. Login and the recovery and authenticator challenge steps are the only entry points. The server requests the user from Auth using the access token, compares the verified UUID with ADMIN_USER_ID and checks the verified token’s assurance level when the account has a verified factor. No browser flag, local storage value or profile metadata grants access. Administration stays locked without configuration. Disable public sign-up in Supabase.

Access and refresh tokens use HTTP-only, SameSite=Lax cookies with Secure in production. Cookies have a seven-day maximum age and token lifetime is controlled by Supabase. Use TLS. Sign out on shared devices. A stolen access token may remain usable until expiry. Revoke compromised sessions in Supabase, rotate exposed keys and change the configured administrator UUID if necessary. A recovery email is sensitive. Default recovery uses a one-use authorization code with PKCE. The server keeps the latest verifier in a one-hour HTTP-only cookie limited to the Auth endpoint. The custom template can also supply a single-use recovery hash in the fragment. The login screen clears the URL and the server verifies the owner before authorizing access.

The dashboard, upload handler and draft preview check authorization independently. Write requests also require a same-origin Origin and a custom header. Configure ADMIN_ORIGIN when using a proxy. Login, recovery, verification, saves, file uploads and bulk operations use shared database counters. Shared limits can temporarily lock out the owner. Use provider rate limits and appropriate edge controls as additional protection. The REST client uses a server secret in server-only modules and no browser-side database access. Never expose the service role in scripts delivered to visitors. The SQL grants deny both anonymous and ordinary authenticated clients direct table, view and RPC access. A privileged backend can bypass RLS. Protect it as carefully as the database itself.

## Content

The public query reads only released snapshots from study_public. PostgreSQL time selects the scheduled copy when due. Drafts, hidden parts, unpublished links, private feed configuration, revision history and authentication records stay outside the public projection. The server also checks publication of the ancestors of educational content. Do not put private information in public fields, links, images or their metadata. Unpublishing cannot recall copies already downloaded.

Only repository-controlled files may pass through MDX evaluation. Treat repository access as code execution. Stored Markdown discards raw HTML, uses React escaping, parses a fixed set of lesson blocks with Zod, and uses KaTeX with trust disabled and expansion limits. Uploaded backup JSON never enters the MDX evaluator. Recheck these boundaries before adding an editor extension. Feed imports accept only HTTPS publication subdomains of substack.com at /feed. Redirects, credentials, query strings, custom ports, DTDs and oversized feeds are rejected. Review all titles, links and descriptions before publishing.

## Media and backups

Images are signature-checked, decoded with a pixel limit and re-encoded as WebP. PDFs are parsed and delivered as attachments with a sandbox policy and MIME sniffing disabled. Parsing is not antivirus scanning. Only upload documents you trust. Both storage buckets stay private. Camera originals can contain location metadata. The original download requires an owner session even when the WebP is public. Server routes check public visibility or a verified administrator session and use no-store responses. Public visibility can expose a file even when its article is still a draft. Replacing a shared file changes all references. Reference checks cover stored content and revision snapshots, not arbitrary links outside this system.

Store original media, exported JSON, database snapshots and storage objects separately in access-controlled encrypted backups. JSON contains private content and revisions, excluding session cookies, authentication records and server configuration. Do not place credentials in editable fields. Restore only trusted backups. Review the changes and verify media in a disposable environment before a live restore. SQL restores use a transaction and preserve prior versions for existing IDs. File visibility is deliberately unchanged. JSON transfers are intended for small collections. Use database and bucket backups for complete or larger recoveries.

## Verification limits

Tests run against disposable PostgreSQL and browser fixtures. They cannot prove the security of hosted Auth, SMTP, deployment secrets, provider policies, custom reverse proxies or an existing project's other storage policies. Complete the [setup checklist](SUPABASE_SETUP.md) before production use. Review dependency audit output and security updates regularly.

## Request limits and response headers

The authentication handler reads at most 16 KiB of JSON. The dashboard accepts up to 4,000,000 bytes and multipart requests up to 4,150,000 bytes including the envelope. The reader counts actual bytes before decoding, including requests without a declared size. The file limit remains 4,000,000 bytes. Configure matching upstream limits.

Public pages restrict framing, embedded objects, base URLs, device permissions and cross-origin referrer detail. Only the saved-draft preview allows same-origin framing. Private routes request no shared caching and no indexing. These directives supplement the server authorization checks.
