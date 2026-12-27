# VYBE hosting guide

The easiest way to show the project is to [open the public demo](https://vybe.dyedosprey512.chatgpt.site/). Follow the steps below to publish a separate copy under your own GitHub account. Changes you push to GitHub update that copy independently.

## 1. Publish the demo free with GitHub Pages

The files in `docs/` are ready to serve. You can do this first upload entirely in a browser.

1. Extract the ZIP. Open the **vybe** folder. You should see `README.md`, `package.json`, `src` and `docs` together.
2. Sign in to GitHub and [create a repository](https://github.com/new). Choose **vybe** if the name is free, select **Public** for GitHub Free, and leave the initial README, licence and .gitignore options unselected. The repository contents will be public.
3. In the empty repository select **uploading an existing file**. Drag everything **inside** the extracted vybe folder into the upload area. Keep the folders intact. Commit to the default branch. Check the repository contains `docs/index.html` and `docs/media/`. If you see only a ZIP or an extra folder above docs, fix that before continuing.
4. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**. Choose **main** or your actual default branch, select **/docs** and click **Save**.
5. Open **Actions** to see the deployment. Under **Settings → Pages**, click **Visit site** when ready. Allow up to ten minutes. The normal project URL is `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. The exact address shown by GitHub is authoritative.
6. Test in a private window. Search for **Riverfront** and play the video. Open the link ending in `#post-bridge` in another tab. Use the working site URL in the repository **About** section and update the links in README.md if you want them to point to your copy.

**Git option for Windows and VS Code** — Use this in place of the browser upload in step 3. Open the extracted folder in VS Code and use its terminal. Replace YOUR-USERNAME with your GitHub username and adjust the repository name if necessary. Start with an empty repository that you control.

```powershell
git init -b main
git add .
git status
git commit -m "Publish VYBE discovery demo"
git remote add origin https://github.com/YOUR-USERNAME/vybe.git
git push -u origin main
```

If the repository already contains work, clone it into a separate folder and copy the demo files there after checking for conflicts. Preserve the existing history. Keep private app files, credentials, .env files, node_modules and local databases out of the public repository.

## 2. Pick a site address

| Choice | How to set it up |
|---|---|
| GitHub Pages | Use the automatic github.io project address. No domain registration is needed. |
| Cloudflare Pages | Connect the GitHub repository through **Workers & Pages → Create application → Pages → Import an existing Git repository**. Use the default branch, no framework preset, build command `exit 0` and output directory `docs`. Pick a short available project name like `tryvybe`. Cloudflare assigns a pages.dev subdomain. |
| Student domain | Check the [GitHub Student Developer Pack](https://education.github.com/pack). The listed education offers include one year of .me registration from Namecheap and one year for a standard .TECH domain. Eligibility, availability and partner terms apply. Check renewal fees and auto-renewal before claiming. |

If you prefer automatic builds on Cloudflare Pages, set the build command to `npm run build` and the output directory to `dist`. Set the Node version to 24. The static website needs no database bindings, environment secrets or API keys.

### Connect a student domain to GitHub Pages

1. Use a domain you control. Verify domain ownership with GitHub using the TXT record it gives you. Set the domain in **Settings → Pages → Custom domain** before pointing traffic at GitHub.
2. For a hostname like `www.example.tech`, create a DNS **CNAME** with name `www` pointing to `YOUR-USERNAME.github.io`. Leave out the protocol and repository path. For the bare domain, use [GitHub's current apex records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. Allow DNS and certificate issuance to finish. Enable **Enforce HTTPS** in Pages, then test the custom address. Keep the CNAME file GitHub adds. Check dates before letting a student offer expire. Remove obsolete DNS records and the GitHub custom domain when retiring it.

## 3. Update the GitHub copy

Use Node.js 24 to work on the source. In a fresh clone run `npm ci` once. After making edits, run the following from the repository root.

```sh
npm run build
npm test
git status
git add src docs scripts tests package.json package-lock.json tsconfig.json
git commit -m "Update VYBE demo"
git push
```

**Common fixes**

- **404** — Confirm the publishing branch, the /docs setting, and the exact lowercase filename `docs/index.html`. Check Actions for a failed deployment.
- **Missing styles or videos** — Check for `docs/vybe.css`, `docs/vybe.js`, `docs/fonts` and `docs/media`. Preserve the relative paths. Use HTTPS or the local preview server when testing.
- **Feed appears unchanged after an edit** — Rebuild, commit the generated bundles, wait for publication, then hard refresh.
- **No posts from a friend** — Every browser has its own local collection. This is expected for the public demo.

## 4. Requirements for a shared, multi-user VYBE

The private pilot already runs separately on managed hosting. This repository contains the portable demo. Adding a database key to the demo cannot turn it into the shared app. A self-hosted multi-user version starts from the full pilot source.

| Component | What the pilot uses | What a new deployment needs |
|---|---|---|
| Web and API | React, TypeScript, Vinext and a Cloudflare Worker | A compatible build, a Worker entry point and static assets. GitHub Pages serves static files only. |
| Records | Cloudflare D1 with binding `DB` | A database, migrations and backups for profiles, posts, replies, activity and reports. |
| Images and videos | Cloudflare R2 with binding `BUCKET` | A private bucket, authorized media access, file checks, size and usage limits, and cleanup of removed posts. |
| Identity | The existing host supplies a verified ChatGPT session | Replace the managed integration with your own verified server-side sessions on an independent host. Reject unauthenticated writes and check ownership for updates and deletes. |
| Discovery | Local text similarity plus ranking signals and activity from the API | Keep the ranking logic and add enough independent user activity to evaluate collaborative signals. No paid language-model key is required for the current algorithm. |
| News and moderation | Server-side NASA RSS retrieval, fallback stories and recorded reports | Cache and monitor the source, review reports, rate-limit writes and establish policies for uploaded content. |

**Suggested migration sequence**

1. Keep the original source and production data private. Prepare a staging environment with a fresh D1 database and a separate R2 bucket. Map them to the existing binding names. Review the SQL migrations in the full pilot’s `drizzle/` directory, configure the migration path and apply them to staging.
2. Configure real identity before inviting users. Replace the hosted identity lookup in `app/api/session.ts` and `app/chatgpt-auth.ts`. Never use the pilot's local development identity or trust identity headers from the public internet. Provision neutral profile defaults for new accounts.
3. Configure the Worker build, static assets and server-only secrets on your own account. Test separate users, media playback, deletion, cross-account privacy and failed writes. Confirm that users see shared posts but keep independent histories and saves.
4. Before a public beta, add moderation tools, upload quotas, retention rules, cost monitoring, pagination and tested backups. Keep the public sample demo separate. The current pilot still needs this work.

Workers, D1 and R2 offer limited free usage. R2 has a subscription setup and can bill for usage beyond its allowance. Check current pricing before enabling uploads. 400 files of 25 MB each use about 10 GB before previews and backups. The demo needs none of these subscriptions.

## Official setup references

- [GitHub uploads](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [Student verification](https://docs.github.com/en/education/about-github-education/github-education-for-students/apply-to-github-education-as-a-student) · [Domain offers](https://education.github.com/pack) · [Custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
- [Cloudflare Pages setup](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/) · [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) · [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/) · [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) · [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
