# Lakwatsa Diary

A phone-first scrapbook travel diary of the Philippines, starting with Region 2 (Cagayan Valley).
Plain HTML, CSS and JavaScript. No build step.

## Run it

    npx serve .

Without Supabase keys the site still works: stamps, notes and photos stay on the device.

## Turn on accounts and photo uploads

1. Create a Supabase project.
2. Open SQL Editor, paste `supabase/schema.sql`, and run it once.
3. Copy the project URL and the publishable key into `js/config.js`. Never use the secret or service_role key.
4. In Authentication > URL Configuration, set the Site URL to your live address, and add it to the redirect URLs.
5. In Authentication > Emails, connect your own SMTP server. Supabase's built-in email only reaches your own team, 2 messages an hour, so public sign-ups and password resets need this.

## Put it online

Upload the folder to any static host, such as Vercel, Netlify or GitHub Pages.

## Privacy

- Each account can only read and change its own entries and photos. This is enforced in the database.
- Photos are stored in a private bucket, resized to 1600 px, and saved without their hidden GPS location.

## Where things are

| File | What it holds |
| --- | --- |
| `js/places.js` | Provinces, towns and landmarks. Add a town by adding one line. |
| `js/art.js` | The sticker drawings |
| `js/map.js` | The sea chart: drawing, dragging, zooming, and placing the landmarks |
| `js/store.js` | Saving, accounts and photos |
| `js/app.js` | The notebook pages, account forms and navigation |

Map outlines: [philippines-json-maps](https://github.com/faeldon/philippines-json-maps) (MIT), simplified.
