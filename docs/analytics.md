# Analytics

The `PUBLIC_` values are declared in `cloudflare.config.ts` as `bindings.secret()`. Supply them in `.env` locally. They are read at build time and appear in the served HTML.

**Google Tag Manager.** Set `PUBLIC_GTM_ID` to the container ID (for example `GTM-XXXX`). The snippet is omitted when the variable is empty.

**PostHog.** Set all three or it does not initialize. It runs in production builds only.

| Variable | Example |
| --- | --- |
| `PUBLIC_POSTHOG_KEY` | Project API key (`phc_...`) |
| `PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` |
| `PUBLIC_POSTHOG_DEFAULTS` | `2026-05-30` |

