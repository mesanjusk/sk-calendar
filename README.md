# SK Calendar

Next.js + MongoDB on Render. Default year 2027. Customer private links, logo upload, editable centre details, school footer or centre footer, Excel/CSV import, admin search, WhatsApp Cloud API and monthly browser print.

## Setup
Node 22: npm install, npm test, npm run build, npm start. Set MONGODB_URI, MONGODB_DB=sk_calendar, ADMIN_PASSWORD (at least 12 characters), APP_SECRET (random 32+ characters), CALENDAR_YEAR=2027. Never commit credentials. Render blueprint: render.yaml. Open /admin. Import Excel with Centre Name, Phone, and optional Centre Code and Address. Use stable unique centre codes. Ten-digit phones use +91.

WhatsApp requires opt-in and an approved template with one body variable (centre name) and one URL button (index 0), with URL https://YOUR-HOST/c/{{1}}. Configure WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION, WHATSAPP_TEMPLATE_NAME and WHATSAPP_TEMPLATE_LANGUAGE. Sends are explicit. API acceptance does not prove delivery. Private links are bearer credentials; keep confidential, renew to revoke. Configure Atlas network access and a least-privilege database user. Preview uses recreated placeholder artwork pending approved high-resolution image upload. Browser print is not a commercial print master. Test end-to-end before sharing real customer links.

## WhatsApp sending options
WA Link opens WhatsApp or WhatsApp Web with the recipient and private calendar URL pre-filled; the administrator reviews and sends manually. No Cloud API credentials required. WA API sends the approved template via Cloud API after confirmation and records API acceptance (not delivery). WA Link does not record delivery or send status. Only contact opted-in recipients.
