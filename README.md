# infiniteppf.com

The landing page for Infinite Auto Care's XPEL paint protection film ads, in English and French at `/fr/`.

It's a static site hosted on Hostinger (not GitHub Pages). To publish an edit: run `./deploy.sh` to rebuild `_deploy/site.zip`, commit and push, then run the two Hostinger API calls listed in `deploy.sh`.

All site settings live in `config.js`:
- offer on/off and its end date
- the film name for each package
- the Meta Pixel ID

## Chat bot limits (chat.js)

The chat bot runs fully in the browser today: no AI model and no token cost. Taps drive the quote; typed text is matched to a vehicle or the FAQ.
Caps built in (edit `LIMITS` at the top of chat.js):
- 10 typed messages per visit, then the text box locks (taps still work). Tapping is unlimited.
- 2 off-topic or jailbreak tries (code, essays, homework, "ignore previous instructions", "system prompt"…) and the text box locks. These get a canned reply and are never sent anywhere.
- 200 characters per message, links stripped, 0.8 s minimum between messages, repeats ignored.
- Lead posts to Zapier: at most 4 per visit and 6 per browser per day; the same quote or a second booking is never re-posted. The calculator shares the daily cap.
- Price gate: honeypot field, a form submitted under 1.2 s after it appears is dropped as a bot, Canadian/US mobile numbers only.

Browser caps can be bypassed by anyone who edits the page, so when the AI layer is added, the SERVER must enforce:
1. Anthropic API key only on the server; Console monthly spend limit set; a server-side daily budget counter that switches the bot to FAQ-only mode when hit.
2. Small model (Haiku), max_tokens about 300 per reply, only the last 6 turns sent, a hard stop at 15 messages per conversation.
3. Per-IP limits (e.g. 30 messages/hour, 100/day) plus a bot check (Cloudflare Turnstile) before the first AI call.
4. Pre-filter off-topic and jailbreak text BEFORE calling the model (the same patterns as chat.js), and reject input over 300 characters.
5. The model gets tools only for vehicle lookup, packages, add-ons and price; prices always come from ppf-prices.js math, never the model.
6. Keep the conversation on the server (signed session id); never trust a history the browser sends back.
7. Log tokens per conversation and alert on outliers.
