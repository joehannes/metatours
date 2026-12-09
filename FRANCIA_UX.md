# Francia Tours — experience architecture

*Punta Cana · Soy RD.* This branch (`puntacanasoyrd_francia`, Worker
`franciatours`) runs the same engine as the other sites — catalogue, planner,
cart, payments, transfers, blog, admin — in a different shape. This file is the
reasoning behind that shape, so a later change can keep it coherent.

## 1. Who actually books here

Bávaro / Punta Cana is an all-inclusive coast. The guest we design for:

| | North America (EN) | Latin America (ES) | Germany (DE) | France (FR) |
|---|---|---|---|---|
| Typical party | couples, families, friends' trips, bachelor/ette | big families, often with grandparents | couples, families | couples, families |
| Stay | 4–7 nights | 5–10 nights | 10–14 nights | 7–14 nights |
| Books | early, on the phone, card | late, by WhatsApp, after asking the family group | early, wants every detail in writing | mid, compares, wants "authentique" |
| Fears | scams, hidden fees, wasting PTO | being overcharged as a tourist, nobody answering | unpunctuality, unclear inclusions | tourist traps, mass tourism |
| Humour lands on | PTO, the wristband, buffet logistics, sunscreen | family WhatsApp group, the aunt, "ahorita", gozadera | towel-on-the-lounger, Pünktlichkeit vs. ahorita, SPF 50 | RTT, apéro, râler, "on n'est pas des touristes" |

Three moments decide the sale:

1. **At home, weeks before** — browsing, comparing, booking one or two anchor
   days (Saona, Santo Domingo) and the airport transfer.
2. **Day 1–2 at the resort** — the tour desk quotes, beach vendors pitch, and
   the guest wants something for *tomorrow* without a sales talk.
3. **After the trip** — the photos are on the phone and the memory is fresh;
   this is when a review (and a story) is possible, and almost nobody makes it
   easy.

The competitors (resort desks, the big OTAs, the other sites in this repo)
all answer moment 1 with a catalogue. Nobody owns moments 2 and 3, and nobody
plans *the week* — they sell single days.

## 2. The idea: "choose your speed", then plan the week, then tell the story

```
                ┌──────────────────────── HOME ───────────────────────────┐
                │  "Your resort has a pool. The island has everything      │
                │   else."   →  four doors, one per speed                  │
                └──┬──────────────┬───────────────┬───────────────┬────────┘
                   │              │               │               │
         I know what I want   Build my week   Surprise me    I'm already here
              /tours            /plan        /plan?quick=1    /tours?here=1
           (catalogue)     (week board)    (3 questions →    (tomorrow-first,
                                              top picks)       WhatsApp-first)
                   └──────┬───────┴───────┬───────┴───────────────┘
                          ▼               ▼
                    details page  →   cart / "my week"  →  pay (card, PayPal,
                                                            bank, WhatsApp)
                                                   │
                         after the trip ───────────┘
                          /review  — talk for a minute, AI writes it in your
                          style (formal · funny · business), add photos, and
                          if you allow it, it becomes a story on the blog.
```

### Doors, not a menu
The home page opens with four big doors instead of a carousel and a "book
now". Each door is a speed. The guest self-selects in one tap and every door
lands somewhere useful with no dead end:

* **I know what I want** → catalogue, mood chips on top.
* **Build my week** → the planner, framed as the *week*: who's coming, what
  you're into, how many island days you want to steal from the pool. The
  result is a **week board** — arrival day (transfer), excursion days, pool
  days on purpose between the big ones, departure day (transfer) — not a list.
* **Surprise me** → the same engine with three questions (who, what, how
  wild); the rest defaults. Thirty seconds to a plan.
* **I'm already here** → the catalogue re-ordered for tomorrow: short and
  half-day trips first, a "message us before 6 pm" banner, WhatsApp as the
  main button. No forms.

### The week board
The planner already builds multi-day plans. What changes is what the guest
sees: a fridge-calendar of their stay. Days without an excursion are shown as
**pool days** with a joke instead of being hidden, because a plan that respects
the all-inclusive they already paid for is more believable than one that
fills every day. Arrival and departure days carry the transfer.

### Honest-price tickets
Cards are drawn as tickets: the price on the stub is the price per person,
the stub says what is included (pickup, guide, lunch) when the tour data says
so, and nothing is promised that the data does not say. No fake scarcity, no
countdowns, no "only 2 left".

### After the trip: the review studio
Ported from bavaro.tours (see §4). Writing a review is work; talking is not.
The guest records or types a few sentences, picks a style — *formal*, *funny*,
*business* — and the AI writes a short review in their voice, which they can
edit. Photos and clips go into the site's media pool. If they tick the box, a
first-person article is written from what they said, in all four languages,
and queued for the blog.

## 3. Voice

Francia is the host: a Dominican woman from Higüey who has done this for
years, proud of her country (*soy RD*), funny, and allergic to small print.
The jokes are *with* the guest, never about Dominicans and never about staff.
Every locale is written, not translated:

* **EN — North America**: dry and friendly. PTO, the wristband, the buffet,
  "your out-of-office is on".
* **ES — Latinoamérica**: warm, family-first, Dominican spice (*vacilón*,
  *ahorita*, *un chin*), the family WhatsApp group, the aunt with opinions.
* **DE — Deutschland**: affectionate self-irony. Liegen-Handtuch, Pünktlichkeit
  vs. *ahorita*, LSF 50, Urlaubstage.
* **FR — France**: complicit. Les vacances c'est sacré, RTT, l'apéro, râler
  comme sport national, « on n'est pas des touristes ».

Rules: humour in headings and empty states, plain language in anything that
costs money (prices, payment, cancellation). Never joke in an error message
that blocks a payment.

## 4. Ported from bavaro.tours

The bavaro.tours source branch is not in this repository; the server code was
recovered from its deployed Worker and rewritten as TypeScript here.

| Piece | Where | What it does |
|---|---|---|
| Guest review sessions | `functions/api/review.ts`, `shared/guestReview.ts` | rate-limited session → Whisper transcription → AI compose in 3 styles → signed Cloudinary upload of portrait/photos/clips → submit (unapproved unless admin) |
| Review → article queue | `worker/reviewArticles.ts` | with consent, a first-person article in EN/ES/FR/DE from what the guest said, using their photos or the image pool |
| Scheduled articles | `worker/blogAutomation.ts`, `shared/blogAutomation.ts`, `functions/api/blog-automation.ts` | every 6/12/24 h, a traveller story or editorial feature for one tour, four editions, images from the pool |
| Traveller personas | `shared/travelerPersonas.ts` | composite narrators by region, party, heritage and season |
| Image pool | `image-catalog` in KV, `functions/api/data.ts`, Admin › Image pool | one shared pool of photos tagged by category, excursion, audience and hashtag that articles pick from |
| Cron | `worker/index.ts` `scheduled`, `[triggers]` in `wrangler.toml` | hourly look at what is due |

## 5. Visual system — "Larimar & Flamboyán"

* **Larimar** (the blue stone found only in the DR) for the sea, links, calm.
* **Flamboyán** (the red-orange tree that blooms in June) for action.
* **Mamajuana** amber for warmth and prices; **cacao** for ink instead of navy;
  **coco** cream for paper.
* Type: *Bricolage Grotesque* for display (characterful, slightly wonky, like a
  hand-painted colmado sign), *Figtree* for text, *Caveat* for Francia's
  handwritten notes.
* Shapes: tickets with perforated stubs, slightly rotated stickers, a resort
  wristband as the progress bar, hand-drawn underlines.
* The nine colour family names shared code relies on (`ink paper mango
  hibiscus lagoon sky jungle sunset grape`) are kept and re-pointed at this
  palette, so the shared admin keeps working.

Performance rules from CLAUDE.md apply: animate `transform`/`opacity` only, no
sticky blurred header, nothing expensive hidden behind a breakpoint.
