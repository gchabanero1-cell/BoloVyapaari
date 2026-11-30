# BoloVyapaari — Voice-First Billing & Khata

A voice-first billing and khata (credit ledger) assistant for Indian Kirana stores and small merchants.
Round 2 prototype: one core flow — speak order → parse → GST invoice → confirm/save.

## Run with Docker (one command)

```bash
docker compose up --build
```

(If you have the legacy binary: `docker-compose up --build`)

Open http://localhost:3000

No API keys required. App works with built-in local Hinglish NLP parser and browser voice.

## Test

1. Open http://localhost:3000
2. Tap "Boliye / Speak Order" or use "Try Sample Voice Commands" chips.
3. Confirm invoice updates, edit items, click "Confirm & Save".
4. Check Digital Khata balances update.
5. Optional: Settings modal accepts optional keys; leave empty — app still works.

## Notes
- Speech recognition requires a supported browser (Chrome/Edge) and secure context (localhost or HTTPS).
- No `.env` file required. `.env.example` contains placeholders only.
- Do not commit real secrets. `.gitignore` ignores `.env`.