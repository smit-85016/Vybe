// The demo has no server. Each path gets its own IndexedDB on shared hosts such as github.io.
import {
  defaults,
  type Item,
  type Reply,
  type State,
  type Format,
} from "./catalog";

type Draft = {
  title: string;
  content: string;
  format: Format;
  topic: string;
  file?: File;
};
type StoredPost = { post: Item; blob?: Blob };
type Row =
  | { kind: "profile"; state: State }
  | { kind: "post"; value: StoredPost }
  | { kind: "reply"; reply: Reply }
  | { kind: "hidden"; target: string };
const urls = new Map<string, string>();
let db: IDBDatabase | undefined;
const table = "demo";
const byDate = (a: Item | Reply, b: Item | Reply) =>
  (b.created || 0) - (a.created || 0);

function toPost({ post, blob }: StoredPost): Item {
  if (!blob) return post;
  const url = urls.get(post.id) || URL.createObjectURL(blob);
  urls.set(post.id, url);
  return post.format === "Photo"
    ? { ...post, cover: url }
    : { ...post, media: url };
}
function release(id: string) {
  const url = urls.get(id);
  if (url) URL.revokeObjectURL(url);
  urls.delete(id);
}
async function openStore(): Promise<IDBDatabase> {
  const folder = new URL(".", location.href).pathname;
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("vybe-demo.v1:" + folder, 1);
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      reject(new Error("Browser storage is busy."));
    }, 3000);
    request.onupgradeneeded = () => request.result.createObjectStore(table);
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      if (timedOut) {
        request.result.close();
        return;
      }
      resolve(request.result);
    };
  });
}
async function write(job: (store: IDBObjectStore) => void): Promise<void> {
  const current = db;
  if (!current) return; // The page discloses temporary mode when storage is blocked.
  return new Promise((resolve, reject) => {
    const tx = current.transaction(table, "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () =>
      reject(
        new Error(
          "Could not save here. Check browser storage or use a smaller file.",
        ),
      );
    job(tx.objectStore(table));
  });
}
const put = (key: string, row: Row) =>
  write((store) => {
    store.put(row, key);
  });
export async function readDemo() {
  let rows: Row[] = [];
  try {
    const current = await openStore();
    rows = await new Promise<Row[]>((resolve, reject) => {
      const request = current.transaction(table).objectStore(table).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db = current;
  } catch {
    db = undefined;
  }
  let state = defaults;
  const posts: Item[] = [],
    replies: Reply[] = [],
    reported: string[] = [];
  for (const row of rows) {
    switch (row.kind) {
      case "profile":
        state = { ...defaults, ...row.state };
        break;
      case "post":
        posts.push(toPost(row.value));
        break;
      case "reply":
        replies.push(row.reply);
        break;
      case "hidden":
        reported.push(row.target);
        break;
    }
  }
  return {
    state,
    posts: posts.sort(byDate),
    replies: replies.sort(byDate),
    reported,
    temporary: !db,
  };
}
export const saveProfile = (state: State) =>
  put("profile", { kind: "profile", state });
export const hideHere = (target: string) =>
  put("hide:" + target, { kind: "hidden", target });

export async function addPost(v: Draft, author: string) {
  const { format, topic, file } = v;
  const title = v.title.trim(),
    content = v.content.trim();
  const media = format === "Photo" || format === "Video";
  if (!title || (!media && !content))
    throw new Error("Complete your post first.");
  if (media) {
    const types =
      format === "Video"
        ? ["video/mp4", "video/webm"]
        : ["image/jpeg", "image/png", "image/webp"];
    if (
      !file ||
      !types.includes(file.type) ||
      !file.size ||
      file.size > 25 * 1024 * 1024
    )
      throw new Error("Please choose a supported file up to 25 MB.");
  }
  const post: Item = {
    id: "local-" + crypto.randomUUID(),
    title,
    content,
    topic,
    format,
    author,
    created: Date.now(),
    mine: true,
    creatorId: "demo-visitor",
  };
  const value: StoredPost = { post, blob: media ? file : undefined };
  await put(post.id, { kind: "post", value });
  return toPost(value);
}
export async function addReply(post: string, body: string, author: string) {
  const content = body.trim();
  if (!content) throw new Error("Write a comment first.");
  const reply: Reply = {
    post,
    content,
    author,
    id: "reply-" + crypto.randomUUID(),
    created: Date.now(),
    mine: true,
    creatorId: "demo-visitor",
  };
  await put(reply.id, { kind: "reply", reply });
  return reply;
}
export async function removeHere(id: string, isPost: boolean) {
  await write((store) => {
    store.delete(id);
    if (!isPost) return;
    const cursor = store.openCursor();
    cursor.onsuccess = () => {
      const current = cursor.result;
      if (!current) return;
      const row: Row = current.value;
      if (row.kind === "reply" && row.reply.post === id) current.delete();
      current.continue();
    };
  });
  release(id);
}
export async function resetHere() {
  await write((store) => {
    store.clear();
  });
  for (const id of urls.keys()) release(id);
}
