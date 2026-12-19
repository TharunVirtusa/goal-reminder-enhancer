# Duolingo checker (free Cloudflare Worker)

1. Install Node.js on a computer, then run: `npm i -g wrangler` and `wrangler login`.
2. In this folder run `wrangler kv namespace create KV` and paste the id it prints into `wrangler.toml`.
3. Edit `DUO_USER` in `wrangler.toml` to your Duolingo username. Your Duolingo profile must be public.
4. Run `wrangler deploy`. It prints an address like `https://streak-duolingo.<you>.workers.dev`.
5. In the app: Settings > Duolingo, enter your username and that address, tap Save and verify.

How it works: every 15 minutes the Worker reads your public profile and adds today's date for any of Korean,
Spanish or Chinese whose XP went up. History starts the day you deploy. A lesson finished within a few
minutes of midnight can land on the neighbouring day.
