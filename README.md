# Royal Indian Wedding Invitation Website

A luxury, animated, story-driven digital Indian wedding invitation crafted with **HTML5, CSS3, Vanilla JavaScript, GSAP, ScrollTrigger, and Lucide Icons**.

---

## Project Structure

```text
/wedding-invitation
├── index.html          # Semantic HTML & clearly marked wedding placeholders
├── css/
│   └── style.css       # Royal palette, 3D envelope, editorial typography & responsive grid
├── js/
│   └── script.js       # GSAP choreography, countdown, audio engine, lightbox & RSVP
├── assets/
│   ├── images/         # Bespoke couple, ceremony, and palace photography
│   ├── music/          # Optional custom wedding-theme.mp3
│   └── icons/          # Custom gold SVG motifs (Ganesha, Lotus, Kalash, Diya, Mandala)
└── README.md
```

---

## Customization Guide

All customizable fields are marked with `<!-- PLACEHOLDER: ... -->` comments in `index.html` and inside `WEDDING_CONFIG` at the top of `js/script.js`.

### 1. Replace Couple Names, Parents, & Invitation Message
- Open `index.html` and search for `PLACEHOLDER`.
- Update:
  - `<title>` and `<meta property="og:*">` tags (used when sharing the link on WhatsApp).
  - Envelope inner card (`#envelope-card`) & Wax Seal initials (`A&V`).
  - Hero names (`Ananya & Vihaan` + Hindi subtitle `अनन्या संग विहान`).
  - Traditional Patrika letter (`#story`) parents' names and family cities.
  - Couple profiles (`#couple`) and closing sign-off (`#closing`).

### 2. Update Wedding Date & Live Countdown Timer
- Open `js/script.js` and edit `WEDDING_CONFIG.weddingDateISO`:
  ```js
  const WEDDING_CONFIG = {
    coupleNames: "Ananya & Vihaan",
    weddingDateISO: "2027-02-21T19:00:00+05:30",
    whatsappNumber: "919876543210",
    rsvpEndpoint: ""
  };
  ```
- Update the visible date labels in `index.html` (Hero, Events, RSVP deadline, Closing).
- Once the target date/time arrives, the countdown automatically transitions into the `"Today Is Our Wedding Day!"` celebration banner.

### 3. Replace Photographs
Drop your own `.jpg` / `.webp` photos into `assets/images/` using the same filenames, or update the `<img src="...">` paths in `index.html`:
- `assets/images/hero-couple.jpg` — Main Hero archway photo
- `assets/images/bride.jpg` — Bride portrait
- `assets/images/groom.jpg` — Groom portrait
- `assets/images/event-mehendi.jpg` — Mehendi ceremony photo
- `assets/images/event-haldi.jpg` — Haldi ceremony photo
- `assets/images/event-sangeet.jpg` — Sangeet ceremony photo
- `assets/images/event-wedding.jpg` — Mandap / Pheras photo
- `assets/images/venue-palace.jpg` — Reception / Palace venue photo

### 4. Update Venue & Google Maps
- In `index.html` under `#venue`, update the venue name, address, hospitality note, and `"Get Directions"` link.
- Replace the `<iframe src="...">` URL with your venue's Google Maps embed URL (`Share -> Embed a map -> Copy HTML`).

### 5. Add Background Music
- Place an MP3 track at `assets/music/wedding-theme.mp3` and set `musicSrc: "assets/music/wedding-theme.mp3"` inside `WEDDING_CONFIG` in `js/script.js`.
- With `musicSrc: ""` (default), the site automatically plays a serene, built-in **Web Audio API Indian Classical Tanpura & Santoor Chime** ambience whenever the guest opens the envelope or toggles the **Music** button.

### 6. Connect RSVP to WhatsApp, Netlify Forms, or Backend
- **WhatsApp**: Set `WEDDING_CONFIG.whatsappNumber` in `js/script.js` (country code + number, e.g. `919876543210`). Submitting the RSVP form generates a pre-filled WhatsApp confirmation button.
- **Netlify Forms**: Already enabled via `data-netlify="true"` on `#rsvp-form` — submissions automatically appear in your Netlify dashboard when hosted on Netlify.
- **Custom Backend / Formspree**: Paste your endpoint URL into `WEDDING_CONFIG.rsvpEndpoint` in `js/script.js`.

---

## Running Locally

Because browsers restrict certain local features on `file://`, serve the folder over a lightweight local server:

**Option A — VS Code Live Server**
1. Open this project folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server**.

**Option B — Python HTTP Server**
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

**Option C — Node.js (`npx serve`)**
```bash
npx serve .
```

---

## Deploying to Netlify

### Method 1: Netlify Drop (Fastest — 30 Seconds)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the entire project folder onto the page.
3. Netlify publishes your invitation instantly with HTTPS and enables **Netlify Forms** for your RSVP automatically.

### Method 2: Git + Netlify Continuous Deployment
1. Push this folder to a GitHub, GitLab, or Bitbucket repository.
2. Log in to Netlify -> **Add new site** -> **Import an existing project**.
3. Leave **Build command** blank and set **Publish directory** to `.` (root).
4. Click **Deploy site**.
