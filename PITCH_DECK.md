# Pitch Deck — BoloVyapaari

## 1. Problem and solution
- Problem: Kirana/small merchants in India still bill and track udhaar by hand or typing. Voice is faster and more natural for many.
- Solution: Speak the order in Hinglish/Hindi/English; app parses items, quantities, units, GST; builds GST invoice; optional khata update. No keys required; works offline-ish with local NLP + browser voice.

## 2. Who it is for
- Users: Kirana store owners, small merchants, shop helpers, older adults who prefer speaking.
- Market size: estimate only — millions of small retail shops in India; exact numbers are estimates, to be validated.

## 3. What it depends on
- Voice tools: Browser Web Speech API (en-IN/hi-IN) for recognition; speechSynthesis for readback. No API key.
- NLP: built-in deterministic Hinglish/Indian-English parser (local, no key).
- Storage: localStorage for khata (prototype). No backend.
- Optional (stretch): Wispr Flow dictation into editable command field; optional OpenAI key for enhancement (never required).
- Resilience: if browser speech unavailable, sample chips + editable transcript + Process Command; if optional keys absent, local parser; no UI blocking; app starts without .env. If browser speech service changes, fallback remains.

## 4. Launch plan
- Pilot with 5-10 local kirana stores; train owners/helpers; collect feedback.
- Add regional languages, cloud sync, printer/WhatsApp sharing, UPI, inventory as upgrades.
- Grow via kirana associations, WhatsApp groups, local demos; freemium later.