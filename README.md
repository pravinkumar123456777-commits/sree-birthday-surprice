# Sreevarsha – A Little Universe ❤️ (December 18, 2026)

A 10-page interactive romantic birthday surprise built with **React + Vite + JavaScript** and a secure Node email backend.

## Pages

1. **Page 1 – The Suspense ❤️**: `"Do you love me? ❤️"` with `YES 💗` (starts background music) and `NO 🙈` (moves only when clicked/tapped, never on hover, always staying on-screen).
2. **Page 2 – Welcome to Your Universe 🌙**: Rising moon, gradually appearing stars, glowing particles, and `"Welcome to Your Universe, Sreevarsha ✨"`.
3. **Page 3 – Your Little Gifts 🎁**: 3D purple-and-gold gift box revealing original Polaroid photos one by one.
4. **Page 4 – Little Things I Adore About You 🦋**: 8 interactive magical charms revealing heartfelt messages in glass cards.
5. **Page 5 – My Letter To You 💌**: Full open cream-paper letter with golden border, line-by-line typewriter effect, pink/gold highlights, and flying pink butterfly.
6. **Page 6 – Under The Same Moon 🌙**: Night sky, rising moon, clouds, falling cherry blossom petals, and the supplied father-and-daughter moon photograph.
7. **Page 7 – Birthday Cake Experience 🎂**:
   - Step 1: Real microphone blow detection via Web Audio API (`Blow the candle 🎤`) with ducked music and clear retry/permission states.
   - Step 2: Touch/click the floating golden knife to pick it up.
   - Step 3: Real swipe across the cake to split it into two pieces, revealing pink-and-gold cake layers with fireworks & pink balloons.
8. **Page 8 – Starlight Interlude ✨**: Romantic transition prelude leading into the wishing experience.
9. **Page 9 – Send My Wish ⭐**: Night sky wish box that delivers Sree's wish and timestamp via `/api/send-wish` to `pravinkumar123456777@gmail.com`.
10. **Page 10 – The Final Romantic Moment ❤️**: Supplied pink handwritten-note artwork on a glowing golden envelope, followed by full-screen playback of your original personal video (pausing background music), ending with a heart-shaped constellation and `"With love, Pravin ❤️"`.

## Setup & Assets

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Add your original media files** inside `public/assets/` (or root `assets/`):
   - `public/assets/audio/song.mpeg`
   - `public/assets/gifts/gift1.jpg`, `gift2.jpg`, `gift3.jpg` (any extra photos in `gifts/` also appear automatically)
   - `public/assets/images/father-daughter-moon.jpg` (Page 6 supplied photo)
   - `public/assets/images/final-note.jpg` (Page 10 cropped pink note artwork)
   - `public/assets/video/final-video.mp4` (Page 10 personal video)

3. **Configure Wish Email Delivery (`.env`)**

   Copy `.env.example` to `.env` and fill in your SMTP credentials (for Gmail, use a 16-character Google App Password):

   ```bash
   cp .env.example .env
   ```

   Never expose `.env` secrets in frontend code.

4. **Run locally**

   ```bash
   npm run dev
   ```

5. **Production build & start**

   ```bash
   npm run build
   npm start
   ```
