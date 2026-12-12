# Chatbot proxy

The website chatbot sends messages to this Cloudflare Worker, which answers them with [Workers AI](https://developers.cloudflare.com/workers-ai/), Cloudflare's own hosted AI models. There is no API key: the Worker reaches the model through the `AI` binding in `wrangler.toml`.

## Cost

The Workers Free plan includes 10,000 Neurons of Workers AI a day, reset at 00:00 UTC. With the default model that is a few hundred short replies a day (an estimate: images and long conversations use more). When it runs out, the assistant says it's unavailable and points visitors to the contact form until the reset. Nothing is charged on Workers Free. To go past the daily allowance, upgrade to Workers Paid. See [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/).

Cloudflare says it doesn't use content processed by Workers AI to train models. See [Workers AI data usage](https://developers.cloudflare.com/workers-ai/platform/data-usage/).

## 1. Delete the old Gemini key

The chatbot used to call Gemini, and that key was committed to `app.js`. It's still in this repository's public git history, so delete it in [Google AI Studio → API keys](https://aistudio.google.com/apikey). If this Worker was ever deployed with a `GEMINI_API_KEY` secret, remove that too with `npx wrangler secret delete GEMINI_API_KEY`.

## 2. Deploy the Worker

From this `worker/` folder (in PowerShell, type `npx.cmd` instead of `npx`):

```bash
npx wrangler login
npx wrangler deploy
```

`wrangler deploy` prints the Worker URL, for example `https://tds-chat.<your-subdomain>.workers.dev`.

## 3. Point the site at it

In `js/chat.js`, set `CHAT_API_URL` to that URL, then publish the site. Until you do, the chat button stays hidden, so the site never sends messages to an address you don't control.

## Configuration

`wrangler.toml` holds:

- `ALLOWED_ORIGINS`: the sites allowed to call the proxy. Update it whenever the site moves to a new domain (for example a custom domain on Netlify). For local testing, override it on the command line instead of editing this file: `npx wrangler dev --var ALLOWED_ORIGINS:http://127.0.0.1:8765`. `wrangler dev` calls the real model on your Cloudflare account, so it uses the same daily allowance.
- `AI_MODEL`: the Workers AI model ID. The default, `@cf/google/gemma-4-26b-a4b-it`, can read images and is available on Workers Free. To change it, pick a model in the [model catalog](https://developers.cloudflare.com/workers-ai/models/) that is available on your plan, takes `messages`, and accepts the options the Worker sends (`max_completion_tokens`, `temperature`, `chat_template_kwargs.enable_thinking`). Image chats need a model with vision.
- `ai`: the `AI` binding that gives the Worker access to Workers AI.
- `RATE_LIMITER` and `GLOBAL_RATE_LIMITER`: approximate limits of 20 messages per minute per visitor (IPv6 visitors per /64) and 200 per minute for the whole site. Both are required: without them the Worker refuses requests rather than let anyone use up the daily allowance.

Image requests decode up to 6 MB per call, which can exceed the Workers Free plan CPU limit; use the Workers Paid plan if image chats fail.

## Tests

```bash
node --test worker/
```

Workers AI is mocked, so no Cloudflare account or network is needed.

The assistant's business facts (services, plans, prices, contact details) live in `SYSTEM_INSTRUCTION` in `chat-proxy.js`. Update them there whenever pricing changes.
