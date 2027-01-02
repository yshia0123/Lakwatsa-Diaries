# Lakwatsa Diary

A phone-first scrapbook travel diary of the Philippines, starting with Region 2 (Cagayan Valley).
Built with TypeScript and Vite, without a framework. Accounts and photos use Supabase.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```
npm install
npm run dev
```

The site opens at http://localhost:5173 and updates as you save files. Without Supabase keys it still
works: stamps, notes and photos stay on the device.

| Command           | What it does                                       |
| ----------------- | -------------------------------------------------- |
| `npm run dev`     | Runs the site on your computer                     |
| `npm run check`   | Looks for type mistakes                            |
| `npm run build`   | Checks the types, then builds the site into `dist` |
| `npm run preview` | Shows the built site                               |
| `npm run format`  | Tidies the formatting of every file                |

## Turn on accounts and photo uploads

1. Create a Supabase project.
2. Open SQL Editor, paste `supabase/schema.sql`, and run it once.
3. Copy `.env.example` to `.env.local` and fill in the project URL and the publishable key. Never use
   the secret or service_role key.
4. In Authentication > URL Configuration, set the Site URL to your live address, and add it to the
   redirect URLs.
5. In Authentication > Emails, connect your own SMTP server. Supabase's built-in email only reaches
   your own team, 2 messages an hour, so public sign-ups and password resets need this.

## Put it online

Import the repo in Vercel or Netlify. The build command is `npm run build` and the output folder is
`dist`. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` to the host's environment variables.

## Privacy

- Each account can only read and change its own entries and photos. The database enforces this.
- Photos are stored in a private bucket, resized to 1600 px, and saved without their hidden GPS
  location.

## Where things are

| Path                   | What it holds                                                          |
| ---------------------- | ---------------------------------------------------------------------- |
| `src/data/places.ts`   | Provinces, towns and landmarks. **Add a town here.**                   |
| `src/art/landmarks.ts` | The sticker drawings                                                   |
| `src/world/`           | The map: painting, camera, dragging and zooming, placing the landmarks |
| `src/pages/`           | What each notebook page shows                                          |
| `src/pages.css`        | How the pages look: signs, lined cards, taped photos, the film roll    |
| `src/opening.ts`       | The map that unfolds when the site opens                               |
| `src/notebook.ts`      | Opening the notebook and turning its pages                             |
| `src/router.ts`        | What each address opens                                                |
| `src/store/`           | Saving entries, photos and accounts                                    |
| `src/types.ts`         | The shapes of the data                                                 |

Map outlines: [philippines-json-maps](https://github.com/faeldon/philippines-json-maps) (MIT),
simplified.
