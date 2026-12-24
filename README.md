<p align="center"><a href="https://notsaggs.github.io/bugoblin/"><img src="docs/banner.png" width="100%" alt="Bugoblin: a voxel goblin with a hammer standing on a toy web shop, with a button smashed to pieces in front of him"></a></p>

<p align="center">
  <a href="https://notsaggs.github.io/bugoblin/"><img src="https://img.shields.io/badge/website-play_with_him-f6a6c1?style=flat-square&labelColor=2c1338" alt="Website"></a>
  <a href="https://github.com/notsaggs/bugoblin/releases/latest"><img src="https://img.shields.io/github/v/release/notsaggs/bugoblin?style=flat-square&labelColor=2c1338&color=f6a6c1" alt="Latest release"></a>
  <img src="https://img.shields.io/badge/Chrome-116%2B-3a4fe0?style=flat-square&labelColor=2c1338" alt="Chrome 116 or newer">
  <img src="https://img.shields.io/badge/runs_on-localhost_first-6fbf44?style=flat-square&labelColor=2c1338" alt="Runs on localhost, and elsewhere only if you say so">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff6b35?style=flat-square&labelColor=2c1338" alt="MIT license"></a>
  <a href="https://ko-fi.com/notsag"><img src="https://img.shields.io/badge/Ko--fi-%E2%99%A5_support-f6a6c1?style=flat-square&labelColor=2c1338" alt="Support on Ko-fi"></a>
</p>

**Bugoblin** is a Chrome extension that lets a goblin loose on your local site. He clicks everything, types nonsense into your forms, uploads the wrong files, cuts the connection halfway through and double-clicks the buttons you hoped nobody would double-click. When the time is up you get a report with every bug he hit and what he did to cause it.

<p align="center"><img src="docs/demo.gif" width="720" alt="The goblin hopping around a mug shop, filling in fields and pressing buttons while the bug counter goes up"></p>

## What he does to your site

- **Walks through the whole site.** He follows your links, remembers what he already tried and spends his time on what is new.
- **Clicks, types and double-clicks** everything he can reach, including web components and the `div` you turned into a button.
- **Fills in each form properly once**, to get to what comes after, and then starts with the nonsense.
- **Tries odd values**: -1, 101, -100 and -0 in a field that goes from 0 to 100, only spaces, quotes, emoji, HTML, very long words, dates out of range.
- **Changes the address**: `?id=5` becomes `?id=999999999`, and then `?id=goblin`.
- **Fills in things that contradict each other**: a contract that ends before it starts, a lowest price above the highest, two passwords that are not the same, a 31 February. Click-only calendars and day, month and year lists included.
- **Checks that it was saved.** He fills in a form, reloads the page and looks for what he typed, with the same date.
- **Changes every setting at once**: names with an apostrophe, decimals, codes that start with zero, lists and checkboxes. Then he opens the page again and compares them one by one.
- **Edits and deletes after searching or sorting**, to see whether the button still belongs to that row. He also presses Cancel halfway through.
- **Tries to log in** with an account that does not exist, and with `' OR 1=1`. Only on your own machine, never on other sites.
- **Searches, filters and turns pages**, and compares the list with what it should show.
- **Goes shopping.** He changes quantities, takes away more than there is, compares the price in the list with the one on the product page, does the sums, uses the same coupon twice and tries one that does not exist.
- **Writes decimals with a comma**, `37,25`, like half of the world does.
- **Works in two tabs at once**, and checks that one does not undo what the other saved.
- **Asks again without your login**, to see whether the server hands out private data to anybody.
- **Makes your server fail.** He presses a button that works and answers with an error, or with no connection at all. Those requests never reach your server.
- **Ends your session** in the middle of a form, by answering 401. Your server never gets that request, and he puts back whatever the page threw away.
- **Slows down the connection**, to see whether the page says it is working on it and whether the button can be pressed again.
- **Shuffles the answers**, so the reply to an old search arrives after the new one.
- **Uploads the wrong file**: an `.exe` where you asked for a picture, an empty file, a name that never ends.
- **Uses the page like people do**: Back, Enter, Escape, drag and drop, a full browser storage.
- **Looks into the frames** that come from your own site.
- **Opens the page on a phone**, 360 px wide, before he leaves. Then in dark mode, at 200% zoom, with letters twice as big and with very long names.

<p align="center"><img src="docs/phone.png" width="640" alt="The goblin next to a phone that shows the mug shop, with a banner that does not fit on the screen"></p>

## What he finds

| When something fails | |
|---|---|
| **False success** | The request failed and the page still says "Message sent" |
| **No error shown** | The request failed and the page says nothing |
| **No sign of life** | On a slow connection you press the button and nothing says it is working |
| **Stuck** | A button that stays on "Saving" for good, or a page that can't scroll any more |
| **Lost form** | An error wipes what the user had typed |
| **Breaks when something fails** | One failed request, a full storage or an item that does not exist crashes the code |
| **Old results win** | A slow answer replaces the results of a newer search |

| Wrong results | |
|---|---|
| **Does nothing** | A button that nobody answers, compared with the same button on the other products |
| **Wrong result** | "Blue mug" opens the red one, "Price: low to high" is not in order, the total does not add up or a coupon works twice, `37,25` turns into 3725, a filter lets other things through, page 2 repeats page 1, or a date moves to the day before |
| **Wrong item** | You search, press "Edit" on Olivia and Bruno opens, or "Delete" removes the one next to it |
| **Cancel doesn't cancel** | You close the form without saving and the change stays |
| **Old data left behind** | "New customer" opens with the last customer still in it |
| **Field doesn't work** | What you type ends up in another field or disappears, or a choice jumps back |

| Data and security | |
|---|---|
| **Not really saved** | The page says "Saved", and after a reload all of it is gone, or just the language and one checkbox |
| **Changes what you save** | 4.75 comes back as 4, 02139 as 2139, or O'Brien as `O&#39;Brien` |
| **Anyone can log in** | A made-up email and password open the door |
| **Tabs overwrite each other** | What you save in one tab wipes out what you saved in another |
| **Open to anyone** | Names, emails or orders that the server also gives without logging in |
| **Impossible combination** | The end date can be earlier than the start, or "Repeat password" can be different |
| **Ignored limits** | The page or the server takes a value the field does not allow, an age of -1, "call me" as a phone number, 31 February, nothing at all in a required field, a password shorter than you ask for, or a quantity or total below zero |
| **No length limit** | A name that can have 5000 letters |
| **Wrong file accepted** | The server takes an `.exe` as a photo |
| **Database error** | A quote in a field breaks the SQL |
| **Unescaped HTML** | A harmless `<img>` tag is rendered, or `{{7*7}}` turns into 49 |
| **Exposed password** | It ends up in the address, a cookie or the browser storage, or the server sends it back |
| **Double submits** | The same request sent twice within half a second, or again while the first one is still on its way |

| Things that break | |
|---|---|
| **Crashes and blank pages** | Uncaught errors, unhandled rejections, or a page that disappears |
| **Failed requests and loops** | Errors from the server, or the same address called 15 times within 3 seconds |
| **Broken links and Back button** | Pages and sections that do not exist, routes that give a 404 on reload, Back changing only the address |
| **Broken text** | `NaN`, `undefined`, `Invalid Date` or `[object Object]` on the screen |
| **Frozen pages and timers that pile up** | More than 400 ms without responding, or a new timer on every click |
| **Broken files and console errors** | Images, scripts and styles that fail to load, and whatever goes to `console.error` |

| Hard to use | |
|---|---|
| **Phones** | Sideways scroll, buttons that overlap or are too small to tap, no viewport tag |
| **Doesn't fit** | Long names, big letters or a 200% zoom cut the text or cover the screen |
| **Keyboard** | Things only a mouse can press, dialogs that ignore Escape |
| **Reading** | Low contrast, in dark mode too, images without alt text, buttons and fields without a name |
| **Slow to load** | Images over 1 MB, or content that jumps while the page loads |

When he finds a field with limits he tries several values in a row and fills the rest of the form with normal ones, so you can tell which value caused the bug.

He also saves every form with emails that are not emails, dates that do not exist, required fields left empty and texts that are far too long. First all at once, and then one by one the fields your form did not complain about. He goes by the names people see, so it works without `type="email"` or any other help from the code. If your page or your server turns the value down, he does not report it.

<p align="center"><img src="docs/limit.png" width="760" alt="A bug in the report: Gift boxes accepts 0 to 100, but the page took 101, with the steps and a screenshot of the shop"></p>

## The report

Repeated bugs are grouped. Each one has the last steps before it happened, the stack trace when there is one, and a screenshot for up to 15 of them. Copy a single bug as a GitHub issue, or take the whole report as Markdown.

**Repeat this bug** makes him do the same again in a new tab. Fix the code, press it, and he tells you whether the bug is still there. He starts with the last few moves and, if that is not enough, does them all.

From the second run on, the report compares: which bugs are new, which were already there and which ones he did not see this time, with a button to check them. **Ignore** keeps a bug out of the reports of that site until you ask for it again.

<p align="center"><img src="docs/report.png" width="820" alt="A Bugoblin report with the number of bugs, the steps before the first one and a screenshot"></p>

## Install

It is not on the Chrome Web Store yet, so you load it by hand:

1. [Download bugoblin.zip](https://github.com/notsaggs/bugoblin/releases/latest/download/bugoblin.zip) and unzip it somewhere you won't delete it, because Chrome loads it from there.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `bugoblin` folder, the one with `manifest.json` inside.

To update, replace that folder with the one from the [latest release](https://github.com/notsaggs/bugoblin/releases/latest) and press the reload arrow in `chrome://extensions`. When there is a new version the icon says **new**, and the popup has a link to it.

## Use

<img src="docs/popup.png" width="280" align="right" alt="The popup, with 15, 30 and 60 second runs and a button to release the goblin">

1. Open your site on `localhost`, or [any other site you let him into](#other-sites).
2. Click the Bugoblin icon and pick 15, 30 or 60 seconds.
3. Press **Release the goblin** and watch.

The report opens when he is done. **Esc** or **Stop** ends the run early.

Nothing broken at hand? `npm run demo` starts the mug shop from the GIF at `http://localhost:4321`. Its bugs are there on purpose. You need Node.js for that one.

<br clear="right">

## Before you let him in

He submits forms for real, which is why he stays on `localhost`, `*.localhost` and `127.0.0.1` until you tell him otherwise.

| | |
|---|---|
| **Your data** | It can change. Use a test database. |
| **Logged in pages** | When you are logged in, he repeats some of the requests that only read data, without your login, to see what a stranger would get. |
| **Outside services** | Your app may still call them. Use test keys for payments and email. |
| **Confirm dialogs** | He always answers no. |
| **Files** | The ones he uploads are tiny and harmless. The `.exe` is a line of text. |
| **Links** | He follows the ones to your own pages, after checking that they exist with a request that carries no cookies. He leaves other sites alone and skips links to log out or delete. |
| **Off limits** | Add `data-bugoblin-ignore` to anything he should not touch. |
| **Privacy** | Reports, and what he remembers about each site, stay in your browser. No account, no server, no tracking. Once a day he asks GitHub for the number of the latest version, and sends nothing about you or your sites. |

He picks what to do at random, so two runs can find different things, and an empty report does not mean there are no bugs. Give him 60 seconds on a site with several pages. He can't see inside frames from other sites, and he goes by the names of the fields to know which ones belong together, so `date1` and `date2` tell him nothing. The phone is skipped on sites that refuse to be shown in a frame.

### Other sites

On any other site the popup shows a switch, and it is off. Turn it on, say yes to Chrome, and he can work on that site and no other. He remembers it until you turn it off.

**Only do it on a site that is yours, or with the owner's permission.** What he types into the forms stays there, and real people may see it. A staging copy with test data is the best place for him.

Out there he is more careful:

- He leaves alone the buttons and forms that pay, order, delete or remove, going by their text in English, Spanish and a few words of French, German and Portuguese. He knows the usual trash icons too, but an odd one with no name can slip through.
- He never repeats your requests without your login.
- The run ends if the page takes him to another site.

## Development

The extension is plain JavaScript with no build step. Edit `extension/`, then reload it in `chrome://extensions`.

| Command | What it does |
|---|---|
| `npm run demo` | Starts the broken mug shop |
| `npm run site` | Runs the website locally |
| `npm test` | Unit tests |
| `npm run test:e2e` | Releases the goblin on the shop and checks what he finds |
| `npm run test:detect` | Checks that he finds every bug on the careless pages in `test/pages.mjs` and none on the careful ones |
| `npm run test:repeat` | Repeats a bug on a page that still has it, one that was fixed and one that is gone |
| `npm run test:report` | Checks what is new, what is gone and what is ignored from one run to the next |
| `npm run test:navigation` | Checks reloads, Stop and what happens when the page goes elsewhere |
| `npm run test:guest` | Checks the switch for other sites, and that he never pays or deletes there |
| `npm run test:update` | Checks that he tells you about a new version, and keeps quiet when there is none |
| `npm run test:site` | Scrolls through the website on desktop and phone sizes |

Run `npm install` first. The browser tests use your installed Chrome.

The goblin is a pixel map in `extension/src/goblin-art.js`. The extension draws it flat and the website turns the same map into voxels with Three.js.

## Credits and license

Made by [notsag](https://github.com/notsaggs). [MIT](LICENSE) licensed. The fonts are [Jersey 10](https://github.com/scfried/soft-type-jersey), Atkinson Hyperlegible and Schibsted Grotesk, all under the SIL Open Font License.

If he saved you some time, you can [support me on Ko-fi](https://ko-fi.com/notsag) ♥
