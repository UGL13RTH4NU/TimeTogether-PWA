# Publish TimeTogether on GitHub Pages

The package is ready to serve as static files. No package manager, API key, database, server process or compilation step is needed.

## First release

1. Create a **new** GitHub repository named `TimeTogether-PWA`. Keep the original `What-Time-Is-It` repository separate. Start with an empty repository so there is no conflicting README. Choose public visibility if you want public source and free public Pages hosting.
2. On Windows, extract the downloaded ZIP. Open the extracted folder. You should see `index.html`, `sw.js`, `manifest.webmanifest`, `style.css` and the `icons`, `js` and `tests` folders alongside the Markdown documents.
3. In the new GitHub repository, use **uploading an existing file** or **Add file → Upload files**. Drag the **contents** of the extracted folder, including the subfolders, onto the upload page. Commit to `main`. Verify that `index.html` is at the repository root. Uploading the ZIP itself will not publish the app.
4. In **Settings → Pages → Build and deployment**, set **Source** to **Deploy from a branch**. Choose `main`, **/(root)** and **Save**.
5. Wait for the Pages deployment to succeed. Open the URL shown by GitHub. For the proposed name under UGL13RTH4NU the expected address is [TimeTogether](https://ugl13rth4nu.github.io/TimeTogether-PWA/).
6. Open that address on a phone in Chrome. Wait for **Ready offline** in the footer, then choose **Install app**. Verify your settings by reopening the installed app.

If you choose another repository name or owner, replace the example URLs in README.md and INSTRUCTIONS.md. The app derives its own URLs at runtime. Its manifest paths, service worker and icon references are relative to the project directory.

The optional single-file preview is separate from this ZIP. Leave it out of the repository. It uses its own browser storage. To move any test data, export a backup from the preview and import it into the hosted app.

## Check the release

- Open the same link on a second device. Change its language and home zone. Share a converter link between devices and compare the UTC rows.
- Add a server clock, a reset and a weekly event. Close and reopen the tab. Verify the countdown and group.
- Try a QR code on another phone. For a Google Calendar test, review the draft and close it without saving unless you want the event.
- When **Ready offline** appears, disconnect from the network and relaunch. Reconnect before testing Calendar.
- Back up your settings. Try importing a single group before replacing all local data.
- Optional developer checks use Node.js 22 or newer. From the repository root run `node tests/check.cjs`. No dependencies are needed.

## Publish changes later

1. Back up local data from **Settings** and keep a release copy of your working source.
2. Change the files, then update the **VERSION** value at the top of `sw.js` for each release, including translation, icon and CSS changes. Keep the displayed version in `js/app.js` and the change log consistent. Add new required assets to the service worker’s file list.
3. Commit the revised files together. After deployment, reopen the online app. Choose **Check for updates** in Settings, then **Update now** in the footer when offered.
4. Leave the service worker scope at `./`. This keeps the cache limited to this project. Keep the browser storage key stable to retain existing data.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` and `style.css` | Entry point, responsive layout, light and dark themes |
| `js/app.js` | Views, events, groups, templates, backups and preferences |
| `js/time.js` | Location list, local-time conversions and time changes |
| `js/languages.js` | All 15 interface dictionaries. Keep keys aligned with English. |
| `js/icons.js` and `js/qr.js` | Local vector icons and QR generation |
| `manifest.webmanifest` and `icons/` | Installation identity, shortcuts and artwork |
| `sw.js` | Versioned offline files and update handling |
| `tests/check.cjs` | Repeatable checks for conversions, recurrence, storage and package assets |

Retain the third-party notices when distributing this project. Choose your own repository license for the original project work before inviting others to reuse it.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [User guide](./INSTRUCTIONS.md)
