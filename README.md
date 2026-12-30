# Nibble

A daily spending allowance app with a pet hamster. Enter the money you have and the date you get more; Nibble shows how much is safe to spend today. The UI is in Indonesian.

- Today's allowance after unpaid bills and savings, with a preview before you buy
- Full history per month with notes, search, edit and undo; categories and a saving streak
- Backup and restore as a file, CSV export
- Installable on the web and works offline
- A hamster to pet and feed, daily quests, a shop, a catch-the-seeds mini game
- Data stays on the device unless you choose to sign in

## Account and sync (optional)
Without signing in, everything stays on the device. Signing in with Google syncs the data between devices through Supabase.
- `gabung.js` merges changes from two devices (three-way merge), `akun.js` handles login (PKCE) and sync. Both files are the same in Nibble and Tabbit.
- Schema and security rules are in `supabase/sinkron.sql`.
- The key in `akun.js` is a publishable key. Row Level Security limits each account to its own rows.

## Android app
`Nibble.apk` works offline and adds a daily reminder. Build it with `KEYSTORE=/path/key.keystore KEYSTORE_PASS=... android/build.sh`.

Serve the folder (or open `index.html`) to run the web version. Test the logic with `node --test`.

Built with AI assistance (Claude).
