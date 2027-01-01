# Thai Docs Tracker

A web app that helps Myanmar people living in Thailand keep track of document deadlines. Burmese and English.

ထိုင်းမှာနေထိုင်တဲ့ မြန်မာတွေအတွက် ၉၀ ရက် အစီရင်ခံစာ၊ ဗီဇာ၊ ပတ်စပို့၊ အလုပ်လုပ်ခွင့်ပါမစ် စတဲ့ စာရွက်စာတမ်းတွေရဲ့ ရက်စွဲကို မှတ်ပေး၊ သတိပေးတဲ့ web app ဖြစ်ပါတယ်။

## Features

- Tracks 90-day reports, visas, passports, driving licenses, work permits and other documents
- Works out the next 90-day report date from the last one
- Shows days left or overdue, with a reminder period from 3 to 180 days
- Alerts in the app, and optional browser notifications while the app is open
- Optional photo of each document, kept in a private storage bucket
- Optional paid renewal requests: the admin quotes a price and the user uploads a payment slip
- Admin page with fingerprint or face sign-in (passkeys)

LINE and Telegram reminders appear in the settings but are not connected yet.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | User app |
| `admin.html` | Admin page |
| `finger.js` | Passkey sign-in |
| `supabase-setup.sql` | Core tables, access rules and photo storage |
| `passkeys.sql` | Admin check for two-step or passkey sign-in |
| `promptpay.jpg` | The maintainer's payment QR |

## Run your own copy

There is no build step. The app is static files plus a [Supabase](https://supabase.com) project.

1. Create a Supabase project. In the SQL Editor, run `supabase-setup.sql`, then `passkeys.sql`.
2. Put your own project URL and anon key in `index.html` and `admin.html`.
3. Replace `promptpay.jpg` with your own payment QR, or delete it.
4. Sign up once in the app, then make yourself admin with the commented lines at the end of `supabase-setup.sql`.
5. Host the files on any static host, such as GitHub Pages.

**Known gap:** the SQL files do not yet include everything the live app uses. Renewal requests, the audit log and the extra profile fields need database objects that are still to be added here.

## Privacy

Row-level security limits each user to their own records. Admins can read user profiles and document records. Never post real document photos or personal details in issues.

## Contributing

Issues and pull requests are welcome, in Burmese or English.

This app is a personal reminder tool, not legal advice. Check dates and rules with Thai Immigration.

## License

[MIT](LICENSE)
