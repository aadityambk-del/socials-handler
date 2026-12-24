<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/hero-dark.webp">
  <img src=".github/readme/hero-light.webp" alt="Socials Handler. The words One video, Every feed pass behind a runner on a mountain road." width="100%">
</picture>

<h3>Film your run or gym session once. Caption it, post it and see what it earned, all in one place.</h3>

<a href="#take-the-tour">Take the tour</a> &nbsp;&nbsp;&nbsp; <a href="#what-you-can-do">What you can do</a> &nbsp;&nbsp;&nbsp; <a href="#run-it">Run it</a> &nbsp;&nbsp;&nbsp; <a href="#connect-youtube">Connect YouTube</a>

</div>

<br>

## Take the tour

One video travels with you down the page, from the opening shot to your next idea.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/tour-dark.webp">
  <img src=".github/readme/tour-light.webp" alt="A recording of the site: switching sports, moving a subtitle, opening trends, dealing the reel out to four platforms, then exploring results and earnings." width="100%">
</picture>

<br>

## What you can do

<table>
<tr>
<td width="33%" valign="top"><h3>Upload</h3>Add one video, pick its topic from photos and switch each platform on or off.</td>
<td width="33%" valign="top"><h3>Captions</h3>Get a caption for each platform in three styles. Drag the subtitle where you want it in the preview.</td>
<td width="33%" valign="top"><h3>Trends</h3>Open up reel ideas for each platform and save the one you like.</td>
</tr>
<tr>
<td valign="top"><h3>Post</h3>Press one button and watch your reel being dealt out to every feed.</td>
<td valign="top"><h3>Results</h3>See views, engagement and followers. Click a reel to see its own daily views.</td>
<td valign="top"><h3>Revenue and next reel</h3>Follow ad revenue by month, slide to estimate what a reel could earn, then get an idea for the next one.</td>
</tr>
</table>

<br>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/phones-dark.webp">
  <img src=".github/readme/phones-light.webp" alt="Five phone screens: captions, trends, home, results and the next reel idea." width="100%">
</picture>

<sub>Switch GitHub between light and dark to see both themes.</sub>

</div>

<br>

## What is real today

| | Works now | Sample or demo |
|:--|:--|:--|
| **YouTube** | Sign-in, uploads, stats and ad revenue. Tested against a stand-in for Google, not yet on a real channel. | |
| **Facebook, TikTok, Instagram** | | Posting, results and revenue |
| **Captions and trends** | Editing and copying captions, saving ideas | The captions and trends themselves |
| **Subtitles** | Editing, moving and restyling them in the preview | They are not added to the posted video yet |

## Run it

You need [Node.js](https://nodejs.org) 22.9 or newer.

```bash
git clone https://github.com/aadityambk-del/socials-handler.git
cd socials-handler
npm install
npm start
```

Then open **http://localhost:5178**. If the address is already in use, the site is probably already running, so just open it.

## Connect YouTube

The site works without this step. To use your own channel, create free Google keys and paste them into a private `.env` file. The [setup guide](SETUP-YOUTUBE.md) walks through every click.

Posts start as **Only me** unless you choose otherwise. Your keys and sign-in stay on your computer, and Git ignores both.

<details>
<summary><b>How it is built</b></summary>

<br>

React and [Astryx](https://www.npmjs.com/package/@astryxdesign/core) components, built with Vite and served by a small Node server.

| File | What it does |
|:--|:--|
| `src/App.jsx` | Puts the screens, menu and themes together |
| `src/Create.jsx`, `src/Results.jsx` | The eight screens |
| `src/feed.js`, `src/reel.js` | Smooth scrolling and the video that travels with it |
| `src/motion.jsx`, `src/Charts.jsx` | Animations and charts |
| `src/data.js` | Sample content and the caption writer |
| `src/youtube.js`, `server.mjs` | YouTube sign-in, uploads, stats and revenue |
| `test/` | Tests the YouTube connection against a stand-in for Google |

Run the tests with `npm test`. Motion is reduced for anyone who asks their device for less of it.

The files `app.js`, `styles.css`, `scene.js` and `youtube.js` in the main folder, along with `gear/` and `tools/`, belong to the first version and are no longer used.

Photos are from Unsplash, listed in [SOURCES.md](public/photos/SOURCES.md).

</details>

<br>

<div align="center"><b>Film once. Post everywhere. Go train.</b></div>
