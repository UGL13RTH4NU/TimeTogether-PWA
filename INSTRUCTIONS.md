# TimeTogether user guide

[Open TimeTogether](https://ugl13rth4nu.github.io/TimeTogether-PWA/) · [README](./README.md)

## Topics

1. [Set your home zone](#set-your-home-zone)
2. [Install and use offline](#install-and-use-offline)
3. [Convert an appointment](#convert-an-appointment)
4. [Understand UTC and clock changes](#understand-utc-and-clock-changes)
5. [Build groups and label cities](#build-groups-and-label-cities)
6. [Track a server reset](#track-a-server-reset)
7. [Schedule an event](#schedule-an-event)
8. [Get reminders and use Google Calendar](#get-reminders-and-use-google-calendar)
9. [Share a time or QR code](#share-a-time-or-qr-code)
10. [Write a reusable announcement](#write-a-reusable-announcement)
11. [Change language and appearance](#change-language-and-appearance)
12. [Transfer or restore data](#transfer-or-restore-data)
13. [Find help and updates](#find-help-and-updates)

## Set your home zone

Look for the **house and pencil beside the converter title**. On a small screen, the button sits just below the title.

1. Select that button and choose **Use device zone** if it shows the correct zone. Otherwise search by city or country. For Virginia, choose **Eastern · New York**.
2. Check the **Home** row under **Converted times**. It always appears first.

The **Home** shortcut under the date and time sets the starting clock for the conversion. It leaves your saved home zone unchanged.

On first use, TimeTogether can pick up home, cities and display settings from the original converter in the same browser on the same web origin. Otherwise it uses the device zone when recognized. The two apps save future changes separately.

[Back to topics](#topics)

## Install and use offline

- **Android** — Open the hosted site directly in Chrome. Select **Install app** near the bottom or look in the browser menu for **Install app** or **Add to Home screen**. Follow the prompts. A website shortcut may open a browser tab.
- **Windows** — Open the site in Chrome or Edge. Select **Install app** or the install icon near the address bar. The option can disappear if the app is already installed.
- **Browser** — Bookmark the site if you prefer to open it directly.

Load the site online and wait for **Ready offline** in the footer. Then reopen it from that same browser or installation. The converter, clocks, groups, events, templates and bundled languages work from the local cache. Private browsing, clearing site data or storage cleanup can remove the cache.

When supported, long-press the installed icon for shortcuts to **New event**, **World clocks** and **My events**. Available shortcuts depend on the device.

[Back to topics](#topics)

## Convert an appointment

1. Choose the **From time zone** on your invitation. The shortcuts include US Mountain, Central and Pacific time. A shortcut matching your home zone is represented by **Home**.
2. Enter the **Date** and **Time** on the invitation. Read the local date and time in the **Home** row.
3. Choose another group from the menu beside **Add city**, or add locations one at a time.

For example, 3 PM in Denver on January 12, 2027 is 5 PM in New York. If the invitation already displays your local time, use **Home**.

Changing the source reinterprets the entered numbers. To compare the same moment in another place, select **Add city**. **Now** replaces the fields with a snapshot of the current time. For continuously updated times, use **World clocks**.

[Back to topics](#topics)

## Understand UTC and clock changes

UTC is the international reference clock. At 12 noon UTC, a UTC−5 clock shows 7 AM and a UTC+5:30 clock shows 5:30 PM.

Find the **UTC cheat sheet** on the right or below the results. **Browse all offsets** groups places by the offset at your selected time. Select a location to add it to the current group.

- Use a city for a local appointment. Denver changes between UTC−7 and UTC−6. A fixed offset stays constant.
- If a time is skipped in spring, confirm the intended time with the organizer. If it occurs twice, select **First** or **Second** using the offset from the invitation.
- **Next day** and **Previous day** refer to the date in the entry fields. Always check the date before sharing.

[Back to topics](#topics)

## Build groups and label cities

1. Open **World clocks** and select the **+** by **Groups**. Name the group and save it.
2. Select **Add city**. Search for a time zone, country, representative city or offset and select a result. Repeat as needed.
3. Select the pencil by a location to give it a custom label. Choose **Reorder** to move entries up or down. Use **×** to remove a saved clock.
4. Choose **Set as default** to reopen this group on future visits. The star identifies your default group.

Try a **School** group with Denver and Chicago, then an **Alliance** group with cities and a server. **Duplicate** makes an independent copy. Renaming a group keeps its events. Deleting one assigns its events to the remaining default group. Keep at least one group.

Home and UTC are always included. A removed clock can remain visible while it is the current conversion source.

[Back to topics](#topics)

## Track a server reset

1. In **World clocks**, select a group and choose **Add server clock**.
2. Enter a name. Select **UTC** if the game uses UTC. If the game always runs eight hours ahead, search for `UTC+8` and select the result marked **Fixed offset**. Use a city if the clock follows local daylight saving changes.
3. Set the reset schedule to **Daily** or **Weekly**. Enter the reset time on the server clock and, if weekly, choose a day. Save.
4. The row shows the next reset countdown. To plan an event, choose this group on the converter and select your named server under **From time zone**.

A saved event retains the zone and server label used when you created it. If a server changes its clock rules, edit affected events separately.

[Back to topics](#topics)

## Schedule an event

1. To reuse the current conversion, select **New event** below the results. To start from scratch, use **Events → New event**.
2. Enter a title, group, time zone, date, time and duration in minutes. Expand **Location · Notes** for additional details.
3. Choose **Once**, **Daily**, **Weekdays** or **Weekly**. Weekdays means Monday through Friday. Weekly uses the weekday of the starting date. An optional end date includes events starting on that date.
4. Check the home-time preview, choose a reminder if desired, and select **Save**.

A weekly meeting set for 6 PM New York time stays at 6 PM in New York. For a weekly game fixed at 23:00 UTC, start from UTC instead. Recurrences skip nonexistent local times. If a future time repeats, the first occurrence is used unless you selected the second when creating the schedule.

**Events** shows each schedule’s current or next occurrence. **View times** loads that occurrence into the converter. A pencil edits the schedule. The trash icon deletes it after confirmation. Past events remain available until deleted.

[Back to topics](#topics)

## Get reminders and use Google Calendar

TimeTogether can alert you while the app is running. Pick **Remind me** in the event editor. Zero minutes means at the start. Select **Allow notifications** under **Settings** if you also want system notifications and your browser supports them.

For an alert after closing the app, or when your phone is locked, use your calendar.

1. In **Events**, choose **Add to Google Calendar** on the event, then follow the link in the dialog.
2. Review the title, date, time, location and notes. Set a Google Calendar notification. For a series, set the desired recurrence in Calendar and confirm the time zone.
3. Save in Google Calendar.

Each link prepares one occurrence. Changing or deleting an event in TimeTogether leaves the copy in Google Calendar unchanged. Opening a link twice and saving both copies can create duplicates.

[Back to topics](#topics)

## Share a time or QR code

Select **Share link** under the converted times or **Share event** on an event. Review the preview.

- **Share link** inside the dialog copies a URL for one instant. Paste it into chat. Each recipient sees their own home zone and saved cities.
- **QR** displays that same link for another phone to scan.
- **Copy message** copies the selected template, including any custom text.
- **Copy times** in the converter copies a list starting with UTC.

[Try this shared event](https://ugl13rth4nu.github.io/TimeTogether-PWA/#at=2027-01-03T03:30:00.000Z). It is Saturday, January 2 at 10:30 PM in New York and Sunday, January 3 at 12:30 PM in Tokyo. Shared links open with UTC as the starting clock.

Reschedule by sending a new link. Existing links refer to the old time.

[Back to topics](#topics)

## Write a reusable announcement

Choose **Templates → New template**, give it a name and enter the message. Select field buttons to insert placeholders at the cursor. You can also duplicate a built-in template.

```text
⚔ {title}
{server}
{times}

{link}
```

| Field | Included text |
| --- | --- |
| `{title}`, `{group}` | Event title and group name |
| `{server}`, `{home}`, `{utc}` | Event clock, your home clock or UTC |
| `{times}` | Schedule for the selected group |
| `{link}` | URL for this occurrence |
| `{place}`, `{notes}` | Optional event information |
| `{countdown}` | Time remaining when the preview was generated |

The editor uses an upcoming event or the converter as its sample. For the exact event you want, open **Events → Share event**, then select the template. Check private notes and labels before posting. A copied countdown is a snapshot. The time link stays accurate.

[Back to topics](#topics)

## Change language and appearance

Use the language code at the top or **Settings → Language**. Choose **Automatic** to follow the browser. Arabic uses a right-to-left layout. Your own text stays exactly as you enter it.

Choose **12h** or **24h** for displayed results and messages. Date and time input controls follow your device settings. Select the moon or sun for dark or light mode.

[Back to topics](#topics)

## Transfer or restore data

- To move all your settings, use **Settings → Export settings**. On the other device, choose **Import settings** and select the JSON file. Confirm replacement only after you have backed up anything you want to keep.
- To share one set of clocks, select **World clocks → Export group**. The recipient uses **Settings → Import settings**. A group import adds a copy and retains existing settings.

Full backups include notes and are plain text. Keep them somewhere private. There is no automatic synchronization between devices.

[Back to topics](#topics)

## Find help and updates

Select the **?** icon for help in your chosen language. When connected, open **Settings → Check for updates**. If an update is ready, save any edits and select **Update now** in the footer. Close and reopen other tabs showing the app.

If you cannot install, open the published HTTPS website in a full browser. A downloaded HTML preview is useful for trying the controls. Installation, event URLs, QR codes and managed offline updates need the hosted version.

[Back to topics](#topics) · [Open TimeTogether](https://ugl13rth4nu.github.io/TimeTogether-PWA/)
