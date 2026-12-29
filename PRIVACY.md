# TimeTogether privacy

TimeTogether runs in your browser. It has no sign-in, advertising, application analytics, cloud database or automated message translation. The app does not request your GPS location, contact list or access to read your calendar.

## Stored on this device

The app uses local browser storage for home zone, cities, labels, server clocks, groups, event details, templates and preferences. On a first visit it can copy older converter preferences already available in the same browser origin. It saves subsequent changes under a separate project-specific key. Browsers allow sites under the same origin to share storage, even when their URL paths differ.

The service worker caches application files for offline use. Browser storage can be cleared or evicted. Export a backup first. Removing the installed shortcut may leave browser data intact. To remove saved data, use your browser’s site data controls. Clearing data for a shared GitHub Pages origin can affect other projects on that origin.

## Sharing and external services

- The hosting provider receives ordinary browser requests and may log visits. See [GitHub Pages data collection](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).
- Event links and QR codes encode the selected UTC instant in a URL fragment. Anyone receiving the link can read that time. QR generation is local.
- Copied messages may contain group names, times, labels, locations and notes according to the template you select. Review the preview before posting.
- Opening the Google Calendar link sends the event title, start, end, location, notes and any available event URL to Google. Review sensitive information before following that link. Details may appear in your browser history. Saving a copy is up to you.
- Full backups are unencrypted JSON and may contain private information. Exporting one group includes its name, labels, cities and server configuration. Imported files are read locally.
- Notifications are optional. A device may show the event title and time on its lock screen. You can change notification permissions in your browser or operating system.

[Back to the user guide](./INSTRUCTIONS.md)
