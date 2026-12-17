# Avori website

Next.js website for avoriatelier.com, built from the Figma design "J - Maison Motion". Its content, products, enquiries
and orders are managed in the Avori ERP (new **Website** menu).

## How the pieces fit

```
Visitor -> Website (this folder, Next.js)  -> public API  /api/public/web/...
Team    -> ERP "Website" screens           -> ERP API     /api/web/...          -> PostgreSQL (web_* tables)
                                                                                -> media folder (photos, videos)
```

The website never changes stock, purchases or sales. It reads stock to show "Sold".

## Run on this computer

1. API (from the ERP branch folder): `cd C:\Avoriatelier-web-cms\api`, then
   `$env:DOTNET_ROLL_FORWARD='Major'; dotnet run` (port 5023).
   The first start adds the `web_*` tables to your local database and, in development only, fills them with sample content.
2. ERP: `cd C:\Avoriatelier-web-cms`, then `$env:PORT=3002; npm start`.
3. Website: copy `.env.example` to `.env.local`, then `npm install`, `npm run build`, `npm start` (port 3100).

`API_URL` is read when the website is **built**. Without it the site runs on the sample data in `src/data/seed.json`.

## Daily management (ERP -> Website menu)

| Task | Where | Steps |
|---|---|---|
| Add a product | Web Products | New product: name, type, collection, price, description, photos. Link a stock SKU if it is a real piece. Tick "Show on website". |
| Change a price | Web Products -> Edit | Save. The website follows within a minute. |
| Upload photos or video | Media Library | Choose file, describe it, upload. Large photos are reduced automatically. |
| New collection | Web Collections | Name, text, cover photo, publish. |
| Change home page words or photos | Pages & Settings -> Home page | Edit, Save. |
| Change menu photos or page banners | Pages & Settings -> Menu & page photos | Change, Save. |
| Atelier, bespoke, guides, questions, policies | Pages & Settings -> second tab | Edit, Save. |
| Phone, address, announcement bar, footer note | Pages & Settings -> Website settings | Edit, Save. |
| Answer a viewing or enquiry | Enquiries | Call or email, set Contacted / Closed, add notes. |
| Handle an order | Web Orders | When paid: **Make sales invoice**, then enter the courier and tracking number (**Save shipping**), later tick **Delivered**. |
| Email your subscribers | Email Campaigns | New campaign, save the draft, send a test to yourself, then **Send**. |
| Email list | Subscribers | See who subscribed; download CSV. Only subscribed addresses are included. |

Owner and Manager roles can see and edit the Website menu; other roles cannot.

## Online payment (Razorpay)

The code is in place but off until the keys are set on the **server** (never in the repository or chat):
`Web__Razorpay__KeyId`, `Web__Razorpay__KeySecret`, `Web__Razorpay__WebhookSecret`, and in the Razorpay dashboard a
webhook to `https://<domain>/api/public/web/payments/webhook` for `payment.captured`. Test with Razorpay test keys first.
Until then, orders are recorded as "Awaiting payment" and the visitor is told you will contact them.

## Email (order mails and campaigns)

Off until set on the **server**: `Web__Email__Host`, `Web__Email__Port` (587, STARTTLS), `Web__Email__User`,
`Web__Email__Password`, `Web__Email__From`, optional `Web__Email__TeamAddress` (new-order notice) and `Web__SiteUrl`.
Use an email service (Brevo, Amazon SES, Zoho ...) and set SPF, DKIM and DMARC on the domain.

Customers can follow their order at `/track` with the order number and mobile number.

## Languages

**Switched off (commented out) on request: the site is English only.** To turn it on again, remove the comment marks
noted "Language choice" in `Header.tsx`, `Drawers.tsx` and `src/lib/i18n-server.ts`.

Prepared: English, Hindi and Gujarati. Translations are in `src/data/translations.json` (English text -> [Hindi, Gujarati]).
Text you change in the ERP stays in English until its translation is added there. Search engines see English.

## Client demo (Vercel)

The demo runs on the sample content, with no API: forms and checkout say that nothing is saved. `vercel.json` tells search
engines not to list it; **delete that header if the real website is ever hosted this way**. Vercel's free Hobby plan is
for non-commercial use, so check the plan before using it for the business.

## Before going live

- Real product list, prices, specifications and photographs (everything shown now is sample content).
- Fill the "[to be confirmed]" points in policies and questions; clear the footer preview note.
- Server: set `Web__MediaPath` (default `/var/lib/avori-erp/web-media`), add that folder to backups, raise nginx
  `client_max_body_size` for videos over 30 MB, route `/api/public/web/` for the website domain to the API.
- Move the API to .NET 10 and the server to Node 24 (.NET 8 and Node 20 are no longer supported).
- Keep the ERP out of Google (noindex).
- Do not leave `Web:SeedSampleContent` on in production.

## Not built yet

Courier company integration (tracking numbers are typed in; check that the courier accepts jewellery), invoice PDF and
booking confirmation mails, customer accounts, coupons, returns, ERP customers' birthday and consent fields, product
import in bulk.
