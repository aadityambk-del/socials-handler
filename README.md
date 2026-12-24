<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/banner-dark.svg">
  <img src=".github/readme/banner-light.svg" alt="Socials Handler. One video. Every feed. A phone scrolls through workout reels while a shoe, kettlebell, dumbbell and stopwatch float around it." width="100%">
</picture>

<br>

<h3>The posting day of a running or gym creator, in one scroll.</h3>

<a href="#take-the-tour">Take the tour</a> &nbsp;&nbsp;&nbsp; <a href="#what-each-screen-does">Screens</a> &nbsp;&nbsp;&nbsp; <a href="#run-it">Run it</a> &nbsp;&nbsp;&nbsp; <a href="#connect-youtube">Connect YouTube</a>

</div>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/lane-dark.svg">
  <img src=".github/readme/lane-light.svg" alt="" width="100%">
</picture>

## Take the tour

Swipe through your whole workflow the way you swipe through reels. One push, one screen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/tour-dark.webp">
  <img src=".github/readme/tour-light.webp" alt="A recording of the site: choosing a workout, reading its captions, browsing trends, posting to four platforms, then checking stats and revenue." width="100%">
</picture>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/lane-dark.svg">
  <img src=".github/readme/lane-light.svg" alt="" width="100%">
</picture>

## What each screen does

<table>
<tr>
<td width="33%" valign="top"><h3>Upload</h3>Drop in one video, say what it is about and pick your platforms.</td>
<td width="33%" valign="top"><h3>Captions</h3>A different caption for each platform, in three styles. Edit any of them, and switch subtitles on or off.</td>
<td width="33%" valign="top"><h3>Trends</h3>Reel ideas for gym basics, home workouts, running and track speed, for each platform.</td>
</tr>
<tr>
<td valign="top"><h3>Post</h3>Press one button and watch your reel fly out to every feed.</td>
<td valign="top"><h3>Stats</h3>Views, engagement and followers, with your best reel named in plain words.</td>
<td valign="top"><h3>Revenue</h3>Ad revenue month by month, then a suggestion for what to film next.</td>
</tr>
</table>

<br>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/phones-dark.webp">
  <img src=".github/readme/phones-light.webp" alt="Five phone screens: captions, trends, home, stats and revenue." width="100%">
</picture>

<sub>It follows your theme. Switch GitHub between light and dark to see both looks.</sub>

</div>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/lane-dark.svg">
  <img src=".github/readme/lane-light.svg" alt="" width="100%">
</picture>

## What is real today

| | Works now | Sample data |
|:--|:--|:--|
| **YouTube** | Sign-in, uploads, stats and ad revenue. Tested against a stand-in for Google, not yet on a real channel. | |
| **Facebook, TikTok, Instagram** | | Posting, stats and revenue |
| **Captions and trends** | Editing, copying and saving ideas | The captions and trends themselves |

## Run it

You need [Node.js](https://nodejs.org) 22.9 or newer. There is nothing else to install.

```bash
git clone https://github.com/aadityambk-del/socials-handler.git
cd socials-handler
npm start
```

Then open **http://localhost:5178**. If the address is already in use, the site is already running, so just open it.

## Connect YouTube

The site works without this step. To use your own channel, create free Google keys and paste them into a private `.env` file. The [setup guide](SETUP-YOUTUBE.md) walks through every click.

Posts start as **Only me** unless you choose otherwise. Your keys and sign-in stay on your computer, and Git ignores both.

<details>
<summary><b>How it is built</b></summary>

<br>

Plain HTML, CSS and JavaScript with a small Node server. No framework and no packages.

| File | What it does |
|:--|:--|
| `index.html`, `styles.css` | The eight screens, both themes and the scroll-linked motion |
| `app.js` | Scrolling, captions, charts and sample data |
| `scene.js`, `gear/` | The 3D gear, drawn ahead of time so scrolling stays smooth |
| `youtube.js`, `server.mjs` | YouTube sign-in, uploads, stats and revenue |
| `tools/` | Redraws the 3D gear |
| `test/` | Tests the YouTube connection against a stand-in for Google |

Run the tests with `npm test`. Motion is reduced for anyone who asks their device for less of it.

</details>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/lane-dark.svg">
  <img src=".github/readme/lane-light.svg" alt="" width="100%">
</picture>

<div align="center"><b>Film once. Post everywhere. Go train.</b></div>
