import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' };

export default defineConfig({
	worker: {
		name: "1mkudev",
		compatibilityDate: "2026-12-16",
		compatibilityFlags: ['global_fetch_strictly_public'],
		entrypoint,
		env: {
			ASSETS: bindings.assets(),
			PUBLIC_GTM_ID: bindings.secret(),
			PUBLIC_POSTHOG_KEY: bindings.secret(),
			PUBLIC_POSTHOG_HOST: bindings.secret(),
			PUBLIC_POSTHOG_DEFAULTS: bindings.secret(),
		},
		observability: {
			enabled: false,
		},
	},
});
