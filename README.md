# SK Calendar

Next.js + MongoDB on Render. Default year 2027. Customer private links, logo upload, editable centre details, school footer or centre footer, Excel/CSV import, admin search, WhatsApp Cloud API and monthly browser print.

## Setup
Node 22: npm install, npm test, npm run build, npm start. Set MONGODB_URI, MONGODB_DB=sk_calendar, ADMIN_PASSWORD (at least 12 characters), APP_SECRET (random 32+ characters), CALENDAR_YEAR=2027. Never commit credentials. Render blueprint: render.yaml. Open /admin. Import Excel with Centre Name, Phone, and optional Centre Code and Address. Use stable unique centre codes. Ten-digit phones use +91.

WhatsApp requires opt-in and an approved template with one body variable (centre name) and one URL button (index 0), with URL https://YOUR-HOST/c/{{1}}. Configure WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_GRAPH_VERSION, WHATSAPP_TEMPLATE_NAME and WHATSAPP_TEMPLATE_LANGUAGE. Sends are explicit. API acceptance does not prove delivery. Private links are bearer credentials; keep confidential, renew to revoke. Configure Atlas network access and a least-privilege database user. Preview uses recreated placeholder artwork pending approved high-resolution image upload. Browser print is not a commercial print master. Test end-to-end before sharing real customer links.

## WhatsApp sending options
WA Link opens WhatsApp or WhatsApp Web with the recipient and private calendar URL pre-filled; the administrator reviews and sends manually. No Cloud API credentials required. WA API sends the approved template via Cloud API after confirmation and records API acceptance (not delivery). WA Link does not record delivery or send status. Only contact opted-in recipients.

## Footer and language
Each centre can save up to 25 school entries, choose one or all, reuse centre details, or leave the footer blank. Existing single-school records migrate on read. English/Hindi selector controls editor labels and calendar month/day labels; customer-entered Unicode text is preserved (no automatic translation or transliteration). Use the device's Hindi keyboard. Header and footer text are measured and scaled to their available space, with bundled Devanagari font. Selecting many schools may make print text small; preview before printing.

## Header options
The editable top-right branding area can show the imported centre, one or all of up to 25 separately saved centre/school entries, or remain blank. The original shared round logo is shown when uploaded and the header is not blank. Header and footer selection are independent. Fixed MKCL art and year remain unchanged; the measured text fit and Hindi support apply to both regions.

## Artwork and print studio
Admin only: /admin/printing. Upload raster PNG/JPEG/WebP artwork for every centre or an individual centre, for all months or a specific month. Left-panel mode replaces just the fixed advertisement; full background mode overlays editable branding and generated dates; complete mode assumes the selected month's dates are part of the uploaded art. Keep editable zones clear in full artwork; template positions use the original 1536:1038 ratio. Customer preview receives a reduced-resolution copy, not the original print asset. The customer page has no print/download button and is hidden by print CSS (screenshots cannot be prevented). 
Print setup supports multiple centres, selected month or all months, separate saved school variants, standard/custom paper dimensions in mm, portrait/landscape, rows/columns, margins, gaps, fixed or auto-fit finished width, copy quantity, cut marks, and sheet range. Maximum 500 pieces per job and 50 centres. Output via browser Print / Save as PDF at 100% scale, no browser margins or headers/footers, background graphics enabled. Verify paper dimensions, colour and resolution on a proof before commercial print. This is browser-generated RGB PDF, not certified CMYK/PDF-X or a standalone server PDF generator.

## MKCL centre list import
The first worksheet must contain headers on row 1. Optional columns: Taluka, Email, Coordinator Name, Urban/Rural, LLC Region, RLC Region, Alternate Phone, Phone Review. Import uses centre code as the stable unique key when supplied. Different valid primary/alternate numbers are flagged and both WhatsApp actions are disabled until an administrator confirms the correct number. If the primary changes during confirmation, previous private links are revoked. Use the refreshed link. The actual centre list and contact data are not committed to the public repository.

## 12 × 18 duplex school calendar mode
Admin: /admin/printing/duplex. Four pieces per side, six double-sided cut leaves per complete calendar set. Two school sets fit three physical sheets (six PDF pages). Default pairs are January/December, February/November, March/October, April/September, May/August, June/July. Alternative adjacent and block month orders remain available, choose long or short edge and use matching printer duplex setting. Set per-school complete-set quantities, choose starting centre/school, and pack continuously or leave blank positions at school/centre boundaries. PDF preview batches contain up to 20 physical sheets, with both sides always included; total plan up to 4,000 sheets. Verify one physical duplex proof before production. Browser print to PDF, not certified PDF/X.
