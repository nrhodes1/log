# log

A minimal journal. Open `index.html`, start typing — the rest of the entry appears.
Unlock with the code (`CODE` in `index.html`, default `0000`). `⌘/Ctrl + Enter` saves. Tap an entry to edit or delete it. Entries are kept in the browser and, optionally, a Google Sheet.

## Google Sheet sync (optional)

1. Create a Google Sheet → **Extensions → Apps Script**, paste `apps-script/Code.gs`.
2. Change `SECRET` to something private.
3. **Deploy → New deployment → Web app**, Execute as *Me*, access *Anyone*. Copy the URL.
4. In the log, click `local` (bottom right) and paste `<url>?key=<SECRET>`.

## Hosting

Any static host works, e.g. GitHub Pages (Settings → Pages → deploy from branch).

If you already deployed an older `Code.gs`, paste the new one and publish it via
**Deploy → Manage deployments → Edit → New version** (keeps the same URL).
