# Connect YouTube

You do this once. The Google Cloud project can belong to you, even if the channel belongs to a client.

**Client's channel?** The channel's owner has to press Connect and sign in themselves. Never ask for their password. Add their Google email as a test user in step 2. An invitation through YouTube Studio lets you work in Studio, but we have not confirmed that it also works with this app. After connecting, always check the channel name shown on the site before posting.

## 1. Create a Google Cloud project
1. Open https://console.cloud.google.com and create a project called `Socials Handler`.
2. In **APIs & Services > Library**, turn on both:
   - **YouTube Data API v3** (uploads and channel name)
   - **YouTube Analytics API** (stats and ad revenue)

## 2. Set up the sign-in screen
1. Open **Google Auth Platform** and choose **Get started**.
2. Enter an app name and your email, and choose **External** as the audience.
3. Under **Audience > Test users**, add the Google account that owns the channel.

## 3. Create your keys
1. Open **Clients > Create client** and choose **Web application**.
2. Under **Authorized redirect URIs**, add exactly:

   ```
   http://localhost:5178/auth/youtube/callback
   ```
3. Keep the client ID and client secret on screen for the next step.

## 4. Add the keys to this project
1. Make your private settings file:

   ```bash
   cp .env.example .env
   ```
2. Open `.env` in a text editor, paste in the two values, and save.

Never share `.env`, post it online or paste the secret into a chat.

## 5. Start the site

```bash
npm install
npm start
```

Open http://localhost:5178 and press **Connect YouTube**. Google may warn that the app is not verified. That is expected for your own test app: check that it shows your app name, then continue. Leave every permission ticked.

Ad revenue has its own button on the Revenue screen.

## Good to know
- **Weekly sign-in:** while the Google project is in "Testing", the connection ends after 7 days. Press Connect again.
- **Upload limit:** Google allows a new project 100 uploads a day by default. Your channel may have a lower limit.
- **Visibility:** posts are private unless you choose otherwise. Start with "Only me".
- **Ad revenue:** it only appears for channels in the YouTube Partner Program.
- **Your sign-in** is saved in `.data/` on this computer, readable only by your user account. It is not encrypted. Disconnect deletes it and asks Google to cancel access. You can also remove access at https://myaccount.google.com/connections.

## Before other creators can use it
This version is for one person on one computer. A public version needs hosting, user accounts, encrypted token storage, a privacy policy and Google's app verification. YouTube's rules also limit combining its numbers with other platforms' numbers or creating new metrics from them, which is why YouTube has its own view here.
