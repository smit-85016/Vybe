# VYBE

**One platform. Every interest. Personalized discovery.**

[Try the live demo](https://vybe.dyedosprey512.chatgpt.site/) · [Watch the Riverfront lesson](https://vybe.dyedosprey512.chatgpt.site/#post-bridge) · [Hosting guide](HOSTING.md)

VYBE brings short videos, photography, articles, discussions, text posts and news together in a single feed. This interactive React and TypeScript demo contains 27 sample posts and an animated V logo. It runs on a static host without an API key, database subscription or login.

## Give it a minute

1. Open **Demo** beside the page title. Choose **Explore the Sabarmati Riverfront** to try the same subject as a video, article and discussion.
2. Bookmark the video, return to **For You** and open **Tune feed**. Select **Science**, then **Apply changes**. Check the new order and open a post’s menu to see **Why this post?**
3. Try **Create** to add a post in your browser. Refresh and check **Saved** or your profile. Open **Demo** and choose **Reset demo** for a fresh start.

## Run the included build

Install Node.js 24 and open the folder containing this README in a terminal.

```sh
npm start
```

Open [the local site](http://127.0.0.1:4173/vybe/). Press Ctrl+C to stop. The included preview uses Node’s built-in libraries. The site also works from the root of the preview server.

## Make changes

```sh
npm ci
npm run build
npm test
npm start
```

Run the build and tests again after editing TypeScript or CSS. Refresh the preview after the build. Commit the updated files in `docs/` alongside the source when using GitHub Pages.

| Path | Responsibility |
|---|---|
| `src/page.tsx`, `src/ui.tsx` | Feed, navigation, sharing, profile and post editor |
| `src/catalog.ts` | Sample creators, stories, topics and comments |
| `src/engine.ts` | Text similarity, ranking, recommendations and discovery controls |
| `src/storage.ts` | Local IndexedDB storage and reset |
| `src/loading-logo.*`, `docs/vybe-loading.svg` | Animated V and reduced-motion fallback |
| `docs/` | Ready-to-publish website, including fonts, videos and images |
| `scripts/`, `tests/` | Build, local preview and automated checks |

The build writes `docs/vybe.js` and `docs/vybe.css`. Edit the TypeScript and CSS in `src/` instead of editing the generated bundles. HTML, static illustrations, fonts and media live directly in `docs/`. A fresh `dist/` mirror is created for other hosts.

## What runs in the demo

The ranker builds TF-IDF vectors from titles, tags, topics and excerpts. It considers interests, follows, likes, saves, viewing activity and a recent search topic. The variety setting introduces less familiar topics. Pause history in **Tune feed → Controls** to switch off behaviour-based suggestions. No external AI service or trained ranking model is used.

The feed has fictional profiles, sample reactions, curated highlights and dated news cards with NASA source links. Visitors can create and delete local posts, comments and media up to 25 MB per file. Supported formats are JPEG, PNG, WebP, MP4 and WebM, subject to the browser's codec support.

Posts and files stay in the browser profile that created them. Opening the site on a different domain, device or browser starts a separate demo. Clearing site data can erase changes. If storage is blocked, the demo can run temporarily. Avoid using sensitive files on shared devices. Share links open sample stories. Sharing a local post gives the recipient the demo home link.

## Publish

Use **GitHub Pages → Deploy from a branch → main → /docs**. [HOSTING.md](HOSTING.md) includes the complete setup, optional domain instructions and the requirements for a multi-user deployment.

## Credits

The sample set includes generated illustrations, original audio and short videos. NASA news summaries link to the original reports. Third-party notices are in [the bundled licences](docs/THIRD-PARTY-NOTICES.txt), [DM Sans](docs/fonts/dm-sans-license.txt) and [Space Grotesk](docs/fonts/space-grotesk-license.txt).
