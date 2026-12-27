<div align="center">

# V Y B E

### Discover. Watch. Read. Discuss.

A modern, interactive content discovery and community experience.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Explore%20VYBE-8B5CF6?style=for-the-badge)](https://vybe.dyedosprey512.chatgpt.site)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Compatible-222222?style=flat-square&logo=github)
![Backend](https://img.shields.io/badge/Backend-Not%20Required-success?style=flat-square)

</div>

---

## About VYBE

**VYBE** brings content discovery and social interaction together in a single web experience. Instead of simply scrolling through content, users can explore a feed, watch videos, engage with posts and participate in discussions.

This repository contains the **standalone public demo**, designed to showcase the product concept and interactive frontend without requiring accounts, API keys or a hosted database.

## Live demo

**[Launch VYBE →](https://vybe.dyedosprey512.chatgpt.site)**

Try exploring the feed, playing a video, liking a post, saving content and joining a discussion. Refresh the page to experience browser-local persistence.

## Features

| Feature | Description |
| :--- | :--- |
| Content discovery | Browse a feed populated with sample content. |
| Interactive ranking | Explore content ordered using demo-local ranking logic. |
| Video playback | Watch supported video content within the experience. |
| Community interaction | Engage with posts through comments and likes. |
| Saved content | Save interesting posts for later. |
| Local persistence | Store supported interactions in the browser. |
| Branded loading experience | Animated V logo for a distinctive opening experience. |
| Static deployment | Run the prebuilt demo without a backend server. |

## Technology stack

| Layer | Technology |
| :--- | :--- |
| User interface | React |
| Application logic | TypeScript |
| Client-side data | IndexedDB / browser storage |
| Content | Bundled sample data and media |
| Hosting | Static hosting, including GitHub Pages |

## Architecture

```mermaid
flowchart TD
    U[User] --> UI[React + TypeScript UI]
    UI --> F[Feed and content discovery]
    UI --> I[Likes, comments and saves]
    UI --> V[Media playback]
    F --> R[Local ranking logic]
    F --> D[Sample content]
    I --> S[Browser storage / IndexedDB]
    V --> M[Demo media]
```

All demo interactions run on the client. There is no shared server-side user database, and changes made in one browser are not synchronized with other users.

## Getting started

### Option 1 — Use the live demo

Open the [public demo](https://vybe.dyedosprey512.chatgpt.site). No installation or registration is required.

### Option 2 — Run locally

1. Extract `VYBE-GitHub-Demo.zip` or clone your copy of this repository.
2. Open the project folder in a terminal.
3. To serve the prebuilt demo, run the following command from the repository root (Python 3 required):

```bash
python -m http.server 8000 --directory docs
```

4. Visit [http://localhost:8000](http://localhost:8000).

For source development, follow the bundled hosting instructions and the scripts defined in `package.json`, where provided. A Node.js development environment is required for rebuilding the React source, but not for serving the prebuilt demo.

## Deploy to GitHub Pages

1. Create a public GitHub repository named `vybe`.
2. Extract **VYBE-GitHub-Demo.zip** and upload its contents, preserving the `docs/` directory.
3. Open **Settings → Pages** in your repository.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Choose the `main` branch and `/docs` folder, then click **Save**.
6. Wait for GitHub Pages to complete deployment.

For a repository named `vybe` under the author's GitHub account, the expected URL is:

```text
https://smit-85016.github.io/vybe/
```

This URL becomes active only after a successful deployment. Use the demo archive rather than the full application source archive for static hosting.

## Demo vs. full application

| Capability | Public demo | Full application architecture |
| :--- | :--- | :--- |
| Content | Sample content | Server-managed content |
| Authentication | Not required | Authentication infrastructure |
| Data storage | Browser-local | Cloudflare D1 |
| Media | Demo media | Cloudflare R2 |
| Backend | None | Cloudflare Workers |
| Cross-device synchronization | Not supported | Requires backend integration |

The public demo is a product showcase, not a production social network. Browser data may be lost when site storage is cleared. Do not enter confidential information into demo interactions.

## Future roadmap

Potential enhancements for a production release:

- [ ] Secure user accounts and profiles
- [ ] Cross-device synchronization
- [ ] Personalized recommendations
- [ ] Real-time community interactions
- [ ] Content reporting and moderation
- [ ] Scalable media delivery and analytics

These are future directions, not claims about currently available demo features.

## Author

**Smit Shah** — Computer Science & Engineering student and developer.

[![GitHub](https://img.shields.io/badge/GitHub-smit--85016-181717?style=flat-square&logo=github)](https://github.com/smit-85016)

## License and media

No open-source license is asserted by this README. Refer to the repository's license file, if present, for applicable terms. Third-party media and assets remain subject to their respective rights and licenses.

---

<div align="center">

**VYBE — Discover more. Engage differently.**

If you like the concept, consider starring the repository.

</div>
