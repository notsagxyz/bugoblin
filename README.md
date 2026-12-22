<p align="center"><a href="https://notsagxyz.github.io/bugoblin/"><img src="docs/banner.png" width="100%" alt="Bugoblin: a voxel goblin with a hammer standing on a toy web shop, with a button smashed to pieces in front of him"></a></p>

<p align="center">
  <a href="https://notsagxyz.github.io/bugoblin/"><img src="https://img.shields.io/badge/website-play_with_him-f6a6c1?style=flat-square&labelColor=2c1338" alt="Website"></a>
  <img src="https://img.shields.io/badge/Chrome-116%2B-3a4fe0?style=flat-square&labelColor=2c1338" alt="Chrome 116 or newer">
  <img src="https://img.shields.io/badge/runs_on-localhost_only-6fbf44?style=flat-square&labelColor=2c1338" alt="Runs on localhost only">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff6b35?style=flat-square&labelColor=2c1338" alt="MIT license"></a>
  <a href="https://ko-fi.com/notsag"><img src="https://img.shields.io/badge/Ko--fi-%E2%99%A5_support-f6a6c1?style=flat-square&labelColor=2c1338" alt="Support on Ko-fi"></a>
</p>

**Bugoblin** is a Chrome extension that lets a goblin loose on your local site. He clicks everything, types nonsense into your forms and double-clicks the buttons you hoped nobody would double-click. When the time is up you get a report with every bug he hit and what he did to cause it.

<p align="center"><img src="docs/demo.gif" width="720" alt="The goblin hopping around a mug shop, filling in fields and pressing buttons while the bug counter goes up"></p>

## What he finds

| Bug | How it shows up |
|---|---|
| **Crashes** | Uncaught errors and promise rejections nobody handled |
| **Ignored limits** | A field says 0 to 100, he tries -1, 101, -100, 200 and -0, and the page or the server takes one. Also required fields that accept spaces, wrong emails, dates out of range and totals that turn negative |
| **Failed requests** | Requests and pages that return an error, or never answer |
| **No error shown** | The server turns a form down and the page says nothing about it |
| **Unescaped HTML** | He types a harmless `<img>` tag and `{{7*7}}`, and checks if the page renders or runs them |
| **Double submits** | The same request sent twice within half a second |
| **Request loops** | The same address called 15 times within 3 seconds |
| **Broken text** | `NaN`, `undefined`, `Invalid Date` or `[object Object]` on the screen |
| **Broken links** | Links to pages of your site or sections that do not exist |
| **Frozen pages** | The page stops responding for more than 400 ms |
| **Sideways scroll** | Something is wider than the screen, also at 500 px |
| **Broken files** | Images, scripts and styles that fail to load |
| **Console errors** | Whatever your code sends to `console.error` |

When he finds a field with limits he tries several values in a row and fills the rest of the form with normal ones, so you can tell which value caused the bug. If your page or your server turns the value down, he does not report it.

<p align="center"><img src="docs/limit.png" width="760" alt="A bug in the report: Gift boxes accepts 0 to 100, but the page took 101, with the steps and a screenshot of the shop"></p>

## The report

Repeated bugs are grouped. Each one has the last steps before it happened, the stack trace when there is one, and a screenshot for up to 15 of them. Copy a single bug as a GitHub issue, or take the whole report as Markdown.

<p align="center"><img src="docs/report.png" width="820" alt="A Bugoblin report with the number of bugs, the steps before the first one and a screenshot"></p>

## Install

It is not on the Chrome Web Store yet, so you load it by hand:

1. [Download the project](https://github.com/notsagxyz/bugoblin/archive/refs/heads/main.zip) and unzip it, or clone it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder.

## Use

<img src="docs/popup.png" width="280" align="right" alt="The popup, with 15, 30 and 60 second runs and a button to release the goblin">

1. Open your site on `localhost`.
2. Click the Bugoblin icon and pick 15, 30 or 60 seconds.
3. Press **Release the goblin** and watch.

The report opens when he is done. **Esc** or **Stop** ends the run early.

Nothing broken at hand? `npm run demo` starts the mug shop from the GIF at `http://localhost:4321`. Its bugs are there on purpose. You need Node.js for that one.

<br clear="right">

## Before you let him in

He submits forms for real, which is why he refuses to work outside `localhost`, `*.localhost` and `127.0.0.1`.

| | |
|---|---|
| **Your data** | It can change. Use a test database. |
| **Outside services** | Your app may still call them. Use test keys for payments and email. |
| **Confirm dialogs** | He always answers no. |
| **Links** | He clicks them, but does not follow the ones that load another page. He checks that your own pages exist with a request that carries no cookies, and skips links to log out or delete. |
| **Off limits** | Add `data-bugoblin-ignore` to anything he should not touch. |
| **Privacy** | Reports stay in your browser. No account, no server, no tracking. |

He picks what to do at random, so two runs can find different things, and an empty report does not mean there are no bugs. He can't see inside iframes or shadow DOM yet, and he only notices ignored limits when the page shows the value or sends it with `fetch` or `XMLHttpRequest`.

## Development

The extension is plain JavaScript with no build step. Edit `extension/`, then reload it in `chrome://extensions`.

| Command | What it does |
|---|---|
| `npm run demo` | Starts the broken mug shop |
| `npm run site` | Runs the website locally |
| `npm test` | Unit tests |
| `npm run test:e2e` | Releases the goblin on the shop and checks what he finds |
| `npm run test:detect` | Checks that he finds every bug on a careless page and none on a careful one |
| `npm run test:navigation` | Checks reloads, Stop and the localhost limit |
| `npm run test:site` | Scrolls through the website on desktop and phone sizes |

Run `npm install` first. The browser tests use your installed Chrome.

The goblin is a pixel map in `extension/src/goblin-art.js`. The extension draws it flat and the website turns the same map into voxels with Three.js.

## Credits and license

Made by [notsag](https://github.com/notsagxyz). [MIT](LICENSE) licensed. The fonts are [Jersey 10](https://github.com/scfried/soft-type-jersey), Atkinson Hyperlegible and Schibsted Grotesk, all under the SIL Open Font License.

If he saved you some time, you can [support me on Ko-fi](https://ko-fi.com/notsag) ♥
