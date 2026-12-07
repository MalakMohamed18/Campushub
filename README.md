# CampusHub — Student Services Marketplace

Web Development I project, Borg El Arab Technological University.
A marketplace where students sell skills to each other, organised as a campus map.

## Stack

| Part | What it does |
| --- | --- |
| `web/` | React 18 + Vite app. All pages, the SVG campus map, animations. |
| `api/` | Node + Express API. Holds the private Firebase key, validates every form, rate limits writes, checks the login token. |
| `shared/` | Sample data, validation rules and the Match Me scoring, used by **both** the web app and the API, so the rules can never disagree. |

## Run it

```bash
npm install
npm run dev:api     # http://localhost:4000
npm run dev:web     # http://localhost:5173  (proxies /api to the API)
```

Production: `npm run build` then `npm start` — the API serves `web/dist`, so one process runs the whole site.

## Firebase and accounts

Copy `web/.env.example` to `web/.env` and fill the four public keys from the Firebase console.
Put the private service-account JSON somewhere outside the repo and point `FIREBASE_SERVICE_ACCOUNT` at it.

With the keys filled in, signing up and logging in are real Firebase Auth email + password accounts:

- `web/src/firebase.js` is the only file that talks to Firebase. `watchUser()` wraps
  `onAuthStateChanged`, so a logged-in student is still logged in after a refresh or a
  reopened tab. `logIn`, `signUp` and `logOut` are one short function each, and
  `authErrorKey()` turns Firebase's error codes into the dictionary's messages, so they
  show in English or Arabic instead of a raw code.
- Every API call that reads private data or writes sends `Authorization: Bearer <ID token>`.
  `idToken()` fetches a fresh token for each call. `api/src/firebase.js` verifies it with the
  Admin SDK and sets `req.user` to `{ uid, email }`. No token, a junk token or an expired one
  gets `401` and nothing is saved or returned.
- The browser never reads or writes Firestore itself. Everything goes through the API, so the
  Firestore rules can stay closed: `allow read, write: if false;`. Firestore is used only from
  `api/src/firebase.js`, with the service account.

**Without keys the app runs in demo mode**: Firebase is not started at all, a login is kept in
`localStorage` (email + the name typed at signup), the API accepts `demo-…` tokens, and data is
written to `api/data.json` (created on first write, ignored by git). That is how the site can be
shown before the Firebase project exists. Put the keys in `web/.env` and demo mode switches itself
off: the notice under the login form disappears and real accounts take over.

## Accounts and gating

Some pages only make sense for a logged-in student, so they are behind `RequireAuth`
(`web/src/components/RequireAuth.jsx`):

| Needs an account | Open to everyone |
| --- | --- |
| `/request/:id`, `/post`, `/requests`, `/favorites`, `/account` | `/`, `/services`, `/services/:id`, `/services/:id/reviews`, `/match`, `/about`, `/contact`, `/faq`, `/terms`, `/privacy`, `/login`, `/signup` |

The seller dashboard is one step further: it is for site admins only.

### Who can open the seller dashboard

The list lives in one file: `shared/src/admins.js`.

```js
export const ADMIN_EMAILS = [
  'malakmohamedalib4@gmail.com', // the account that can open the dashboard
];
```

Add or remove an email there, save, and restart the two terminals. That is the whole change,
because the web app and the API read the same file:

- `RequireAdmin` (`web/src/components/RequireAdmin.jsx`) shows an "admins only" page to anyone
  else, and the dashboard link is hidden in the phone menu and on the account page;
- the API answers `403` to `GET /api/incoming` and to accept/decline for anyone else, so the
  page is protected even if someone types the address;
- a visitor who is not logged in still goes to the login page first, then back to the dashboard.

The dashboard shows the requests students sent for the offers **that admin posted**, so an admin
who has not posted an offer sees the empty state. In demo mode the browser is trusted, so the
admin list only really means something once the Firebase keys are in place.

- A visitor who is not logged in is sent to `/login?next=<the page they wanted>`, and the
  login or signup sends them straight back there. The link "Back to the page you wanted" does
  the same thing without logging in. Nothing shows a form the visitor cannot submit.
- While the session is still loading, `RequireAuth` shows "Checking your session…" instead of the
  wall, so a logged-in student never sees a flash of the login page on a refresh.
- Actions that need an account are gated too: the review form is replaced by a short login
  wall (`web/src/components/LoginWall.jsx`), and the heart button sends a logged-out visitor
  to login instead of saving.
- The top bar shows the name and email of whoever is logged in, and `Log out` clears the session
  and returns to the map. On a phone, the same details and the account-only links are in the menu.
- The seller dashboard reads `/api/incoming`, which returns the requests other students sent for
  the caller's own offers. Accept and decline save through `/api/requests/:id/status`. Both are
  admin-only and refuse a request that does not belong to one of the caller's offers (`403`).

### API routes

| Route | Token | Notes |
| --- | --- | --- |
| `GET /api/health` | no | uptime check |
| `GET /api/zones` | no | campus map zones and their counts |
| `GET /api/services` | no | public listing, search and filters |
| `POST /api/match` | no | Match Me scoring |
| `POST /api/contact` | no | contact form, write limited |
| `GET /api/requests` | yes | the caller's own requests |
| `GET /api/incoming` | yes, admin | requests other students sent for the admin's offers |
| `POST /api/requests` | yes | new request; `uid` comes from the token, not the body |
| `POST /api/offers` | yes | new offer; `uid` comes from the token |
| `POST /api/requests/:id/status` | yes, admin | accept or decline, only for the seller who owns the offer |

## Pages

`/` map · `/services` listing · `/services/:id` detail · `/services/:id/reviews` reviews ·
`/request/:id` request form · `/match` Match Me · `/post` post an offer · `/dashboard` seller
dashboard · `/favorites` saved offers · `/requests` my requests · `/account` ·
`/login` · `/signup` · `/about` · `/contact` · `/faq` · `/terms` · `/privacy` · 404.

### Five more pages (added December 2026)

| Page | Route | File | Where its data lives |
| --- | --- | --- | --- |
| Seller dashboard: accept or decline incoming requests | `/dashboard` | `web/src/pages/SellerDashboard.jsx` | the API (`/api/incoming`, `/api/requests/:id/status`) |
| Reviews for one offer: stars, breakdown, form to leave one | `/services/:id/reviews` | `web/src/pages/Reviews.jsx` | `localStorage` |
| Favorites: offers saved with the heart button | `/favorites` | `web/src/pages/Favorites.jsx` | `localStorage` |
| FAQ and help | `/faq` | `web/src/pages/Faq.jsx` | text in `i18n.jsx` |
| Terms of use and privacy policy | `/terms`, `/privacy` | `web/src/pages/Legal.jsx` | text in `i18n.jsx` |

How they fit together:

- `web/src/lib/store.js` keeps the two lists that belong to the browser (reviews and
  favorites) in `localStorage`, so they work with no API running. Requests, offers and the
  dashboard do not use it: they call `web/src/lib/api.js`, which talks to the Node API.
- Reviews and favorites start empty. They belong to whoever is logged in, so there are no
  sample rows any more.
- The heart button on the services list (`Services.jsx`) and on an offer (`ServiceDetail.jsx`)
  calls `toggleFavorite()`. The number next to the heart in the top bar is updated through
  a `campushub:fav` browser event, so it stays correct on every page.
- Reviews and favorites are linked from the offer page. Favorites also appears on the account
  page; the dashboard card only shows for an admin. FAQ, terms and privacy are in the footer,
  where help and legal links belong.
- The FAQ uses plain `<details>` elements: it opens and closes without any JavaScript.
- Each new page uses the existing classes (`list`, `narrow`, `row`, `card`, `badge`, `field`),
  plus a block of new rules at the end of `styles.css`, so the design stays the same.
- Every word is in the dictionary in `web/src/i18n.jsx` under `seller`, `reviews`, `fav`,
  `faq` and `legal`, in both English and Arabic, so all five pages work in RTL too.

## Languages (English + Arabic RTL)

`web/src/i18n.jsx` holds one dictionary with both languages. Components call
`t('nav.services')` for UI words and `tx(service.title)` for data fields, which are
stored as `{ en, ar }` in `shared/src/data.js`.

The switch sets `<html lang dir>`, so the whole layout flips to RTL with almost no
per-component code. Only a handful of things need a rule in the `html[dir='rtl']`
section of `styles.css` (logo corner, tile corner, pager arrows).

- Choice is remembered in `localStorage`.
- `?lang=ar` in the URL opens the site in Arabic (handy for demos and screenshots).
- Validation messages are returned as keys (`errors.emailBad`) by `shared/validate.js`,
  so the same error shows in whichever language the page is in.
- Search matches both languages, so "tutor" and "شرح" both find the tutoring offer.

## Responsive

Three layouts, all in `styles.css`:
- Desktop above 1080px: three-column listing, full nav.
- Tablet 701-1080px: one column, filters in a two-column block, menu behind the button.
- Phone 700px and below: single column, menu behind the button, zone chips under the map
  (the SVG labels are hidden because they would be too small), compact filters.

## Motion

Entrance animations only: buildings rise in, sections fade up on scroll, numbers count up,
one marquee strip. **Nothing follows the mouse** (no cursor ring, no pointer-tracked light, no tilt).
`prefers-reduced-motion: reduce` switches every animation off in `styles.css`.

## Security choices

1. The Firebase admin key lives only in `api/src/firebase.js`. The browser never sees it.
2. Every write goes through the API, which validates with the same `shared/validate.js` rules the form uses.
3. Writes and private reads need a valid Firebase ID token; `verifyUser()` checks it before the route runs.
4. `express-rate-limit` on `/api` only: 120 calls/min per IP, 8 writes/min per IP. Static files
   (the built app) are not counted, so one page load cannot use up the budget. `helmet` sets safe
   headers, JSON bodies capped at 10 kB.
5. Input is trimmed and `<`/`>` are stripped before saving.
