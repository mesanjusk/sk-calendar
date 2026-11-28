# SK Calendar

Next.js + MongoDB on Render. Default year 2027. Customer private links, logo upload, editable centre details, school footer or centre footer, Excel/CSV import, admin search, WhatsApp Cloud API and monthly browser print.

## Setup
Node 22: npm install, npm test, npm run build, npm start. Set MONGODB_URI, MONGODB_DB=sk_calendar, ADMIN_PASSWORD (at least 12 characters), APP_SECRET (random 32+ characters), CALENDAR_YEAR=2027. Never commit credentials. Render blueprint: render.yaml. Open /admin. Import Excel with Centre Name, Phone, and optional Centre Code and Address. Use stable unique centre codes. Ten-digit phones use +91.

WhatsApp requires opt-in and an approved template with one body variable (centre name) and one URL button (index 0), with URL https://YOUR-HOST/c/{{1}}. Configure WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION, WHATSAPP_TEMPLATE_NAME and WHATSAPP_TEMPLATE_LANGUAGE. Sends are explicit. API acceptance does not prove delivery. Private links are bearer credentials; keep confidential, renew to revoke. Configure Atlas network access and a least-privilege database user. Preview uses recreated placeholder artwork pending approved high-resolution image upload. Browser print is not a commercial print master. Test end-to-end before sharing real customer links.

## WhatsApp sending options
WA Link opens WhatsApp or WhatsApp Web with the recipient and private calendar URL pre-filled; the administrator reviews and sends manually. No Cloud API credentials required. WA API sends the approved template via Cloud API after confirmation and records API acceptance (not delivery). WA Link does not record delivery or send status. Only contact opted-in recipients.

## Footer and language
Each centre can save up to ten school entries, choose one or all, reuse centre details, or leave the footer blank. Existing single-school records migrate on read. English/Hindi selector controls editor labels and calendar month/day labels; customer-entered Unicode text is preserved (no automatic translation or transliteration). Use the device's Hindi keyboard. Header and footer text are measured and scaled to their available space, with bundled Devanagari font. Selecting many schools may make print text small; preview before printing.

## Header options
The editable top-right branding area can show the imported centre, one or all of up to ten separately saved centre/school entries, or remain blank. The original shared round logo is shown when uploaded and the header is not blank. Header and footer selection are independent. Fixed MKCL art and year remain unchanged; the measured text fit and Hindi support apply to both regions.
