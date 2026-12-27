import { build } from "esbuild";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";
import assert from "node:assert/strict";
async function importTS(name) {
  const output = await build({
    entryPoints: ["src/" + name + ".ts"],
    bundle: true,
    write: false,
    platform: "node",
    format: "esm",
  });
  return import(
    "data:text/javascript;base64," +
      Buffer.from(output.outputFiles[0].contents).toString("base64")
  );
}
const { defaults, library, artists, pictures, pic, sampleReplies } =
  await importTS("catalog");
const { recommend, related, search } = await importTS("engine");
const { readDemo, addPost, addReply, removeHere } = await importTS("storage");
const root = resolve("docs");
const pathOK = (asset) => {
  assert(asset.startsWith("./"), asset + " must work in a subdirectory");
  const path = resolve(root, asset);
  assert(!relative(root, path).startsWith(".."));
  assert(existsSync(path), "Missing " + asset);
  const url = new URL(asset, "https://example.org/other-repo/");
  assert(url.pathname.startsWith("/other-repo/"));
};
const ids = new Set(library.map((x) => x.id));
assert.equal(ids.size, library.length);
assert.equal(new Set(library.map((x) => x.format)).size, 6);
assert.equal(defaults.name, "Demo Guest");
for (const row of library) {
  if (row.cover) pathOK(row.cover);
  if (row.media) pathOK(row.media);
  if (row.source) assert.equal(new URL(row.source).hostname, "www.nasa.gov");
  for (const other of row.related || []) assert(ids.has(other), other);
}
for (const comment of sampleReplies) assert(ids.has(comment.post));
for (const p of Object.values(pictures)) pathOK(pic(p));
artists.forEach((_, n) => pathOK("./media/a" + n + ".webp"));
for (const v of ["beat", "bridge"]) pathOK("./media/" + v + ".vtt");
const html = readFileSync("docs/index.html", "utf8");
for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) pathOK(match[1]);
for (const match of readFileSync("docs/vybe.css", "utf8").matchAll(
  /url\(([^)]+)\)/g,
))
  pathOK(match[1]);
const built = readFileSync("docs/vybe.js", "utf8");
assert(
  !/\/api\/|\.chatgpt\.site|appgprj_|@gmail|fetch\(|XMLHttpRequest|\.sendBeacon\(/i.test(
    built,
  ),
);
assert.match(built, /vybe-loading\.svg/);
assert.match(built, /indexedDB/);
assert(existsSync("docs/.nojekyll"));
const files = readdirSync("docs", { recursive: true }).filter((f) =>
  statSync(join(root, f)).isFile(),
);
for (const file of files)
  assert(statSync(join(root, file)).size < 25 * 1024 * 1024);
const orderFor = (changes) =>
  recommend(
    library,
    { ...defaults, ...changes },
    {},
    "",
    Date.UTC(2026, 11, 27),
  ).order;
assert.equal(orderFor({})[0].id, "alpine");
assert.equal(orderFor({ interests: ["Science"] })[0].topic, "Science");
assert(!orderFor({ muted: ["Science"] }).some((x) => x.topic === "Science"));
assert(!orderFor({ hidden: ["alpine"] }).some((x) => x.id === "alpine"));
assert.deepEqual(
  orderFor({ paused: true, liked: ["bridge"] }),
  orderFor({ paused: true }),
);
assert.deepEqual(
  library.filter((x) => search(x, "Riverfront")).map((x) => x.format),
  ["Video", "Article", "Discussion"],
);
assert.equal(
  related(
    library.find((x) => x.id === "bridge"),
    library,
    defaults,
  )[0].id,
  "camera",
);
assert((await readDemo()).temporary); // Node has no browser storage.
const draft = {
  title: "Demo draft",
  content: "A note",
  format: "Text",
  topic: "Design",
};
const post = await addPost(draft, "Guest");
assert(post.mine && post.id.startsWith("local-"));
const r = await addReply(post.id, " A reply ", "Guest");
assert.equal(r.content, "A reply");
await assert.rejects(
  addPost(
    {
      ...draft,
      format: "Photo",
      file: new Blob(["unsupported"], { type: "text/plain" }),
    },
    "Guest",
  ),
);
const image = await addPost(
  {
    ...draft,
    format: "Photo",
    file: new Blob(["sample"], { type: "image/png" }),
  },
  "Guest",
);
assert(image.cover.startsWith("blob:") && !image.media);
await removeHere(image.id, true);
console.log(
  "Verified " +
    files.length +
    " site files, " +
    library.length +
    " stories, ranking, privacy, local posts and path-safe assets.",
);
