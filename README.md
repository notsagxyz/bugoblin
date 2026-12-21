<p align="center"><img src="extension/icons/128.png" width="128" alt="A green pixel art goblin with antennae and fangs"></p>

<h1 align="center">Bugoblin</h1>

<p align="center"><strong>Let a goblin break your website before your users do.</strong></p>

Bugoblin is a Chrome extension that releases a goblin on your local site. It clicks everything, types nonsense into your forms and double-clicks your buttons. Then it hands you a report with each bug, a screenshot and the steps that led to it.

**[See him in action](https://notsagxyz.github.io/bugoblin/)**

It is free, open source and runs entirely in your browser. No account, no server, no tracking.

## What it finds

| Bug | Example |
|---|---|
| Uncaught errors and unhandled rejections | An unknown coupon code crashes the cart |
| Failed requests | `POST /api/subscribe` returns 500 |
| Unescaped HTML (XSS risk) | A review is rendered as HTML |
| Double submits | A double click places two orders |
| Frozen pages | Sorting blocks the page for 700 ms |
| Sideways scroll | A banner is wider than a small window |
| Broken files and console errors | A product image returns 404 |

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder.

## Use

1. Open your site on `localhost`.
2. Click the Bugoblin icon and choose **Release the goblin**.
3. Watch. Press **Esc** or **Stop** to end early.
4. Copy any bug as a GitHub issue from the report.

No broken site at hand? Run `npm run demo` (Node.js required) and open http://localhost:4321, a mug shop with bugs planted on purpose.

## Before you release it

- **It only runs on `localhost`, `*.localhost` and `127.0.0.1`.** This is on purpose: it submits forms for real.
- **Your local data can change.** Use a test database.
- **Your local app may call real services.** Use test keys for payments and email.
- It answers "no" to every `confirm()` dialog, and does not follow links that load another page.
- To protect part of a page, add `data-bugoblin-ignore` to it.

## Limits

The goblin acts at random, so two runs can find different bugs, and a clean report does not prove a site is bug free. It does not look inside iframes or shadow DOM yet.

## Development

There is no build step. Edit `extension/` and reload it in `chrome://extensions`.

```bash
npm install
npm test                  # unit tests
npm run test:e2e          # releases the goblin on the demo shop in Chrome
npm run test:navigation   # reloads, Stop and safety limits
npm run test:site         # scrolls the website on desktop and phone
```

### Website

The landing page lives in `site/`. Its Three.js goblin is built from the same pixel map as the extension's sprite, in `extension/src/goblin-art.js`.

```bash
npm run site         # local preview
npm run site:build   # static files in dist/
```

## Support

Bugoblin is free. If he saved you some time, you can [support me on Ko-fi](https://ko-fi.com/notsag).

## License

[MIT](LICENSE)
