# Blue Hawks Security — Static Website

## Folder contents
```
index.html        ← the whole website (text, sections)
css/style.css     ← colours, fonts, layout
js/main.js        ← YouTube video list, WhatsApp forms, menu
images/           ← all photos (keep the same file names when replacing)
```

## 1. Videos
Open `js/main.js`:
- `PROFILE_VIDEO` = the big main company-profile video (currently https://youtu.be/r8BZ1FaIrzI).
- `VIDEOS` = optional extra small video cards. Example:
```js
const VIDEOS = [
  { url: "https://youtu.be/VIDEO_ID", title: "Event security" },
];
```
Any YouTube link works (watch, youtu.be, Shorts).

## 2. Images
All photos are in `images/`. To change one, replace it with a new photo using the **same file name**.
`logo.png` = round logo, `favicon.png` = browser tab icon. The main video plays automatically (muted) — visitors tap the speaker icon for sound.
Compress new photos at https://tinypng.com (keep each under ~300 KB).

## 3. Connect the quote form to Google Forms (optional)
1. Go to https://forms.google.com → **Blank form**. Title: "Blue Hawks – Quote Requests".
2. Add 5 **Short answer** questions: Name, Phone, Service, Location, Details.
3. Click **⋮ (three dots) → Get pre-filled link**. Type `NAME`, `PHONE`, `SERVICE`, `LOCATION`, `DETAILS` in the 5 boxes → **Get link** → **Copy link**.
4. Open `js/main.js` and paste it here: `const GOOGLE_FORM_PREFILLED_LINK = "PASTE HERE";`
5. Upload the site again.
- See requests: Google Form → **Responses** tab. Click the green **Sheets** icon to get them in a Google Sheet.
- Get an email for each new request: **Responses → ⋮ → Get email notifications for new responses**.

## 4. Fill in placeholders
Search `index.html` for `[` and replace: real client reviews (and optionally certificate numbers).

## 5. Host free on your domain — Cloudflare Pages / Netlify / GitHub Pages

### Option A: Netlify (easiest, drag & drop)
1. Go to https://app.netlify.com → sign up free.
2. **Add new site → Deploy manually** → drag the whole `bluehawks-website` folder in.
3. **Domain management → Add a domain** → type your domain.
4. At your domain seller, change the DNS as Netlify shows (or switch nameservers to Netlify's).
5. HTTPS turns on automatically.

### Option B: GitHub Pages
1. Create a free GitHub account and a new **public** repository.
2. **Add file → Upload files** → upload everything inside this folder.
3. **Settings → Pages** → Source: `main` branch, `/root` → Save.
4. In the same page, enter your **Custom domain**, tick **Enforce HTTPS**.
5. At your domain seller, add DNS records:
   - `A` records for `@` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` for `www` → `yourusername.github.io`

### Option C: Cloudflare Pages
1. Sign up at https://dash.cloudflare.com → **Workers & Pages → Create → Pages → Upload assets**.
2. Upload the folder, then **Custom domains → Set up a domain**.

DNS changes can take from a few minutes up to 24–48 hours.

## 6. Updating later
Edit the files → upload again (Netlify: drag the folder into **Deploys**; GitHub: upload the changed files).
