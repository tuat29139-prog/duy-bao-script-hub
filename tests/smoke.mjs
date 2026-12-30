import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const js = readFileSync("app.js", "utf8");
const css = readFileSync("style.css", "utf8");
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const required = [
  "adminDialog","adminCloseMobile","adminArea","loginArea","adminOverview",
  "adminContentGrid","adminScripts","adminExecutors","adminProposals",
  "showAddScript","showAddExecutor","saveScript","saveExecutor",
  "scriptGrid","mobileExecutors","pcExecutors","musicPanel","musicToggle",
  "musicSearch","musicSearchBtn","musicSearchClose","musicResults",
  "musicNowPlaying","musicAudio","musicArtwork","musicTrackTitle",
  "musicTrackArtist","scriptCodeDialog","copyScriptCode","accountDialog"
];
for (const id of required) assert(ids.has(id), \`Missing HTML id: \${id}\`);

for (const [pattern, label] of [
  [/function setAdminView\(view\)/, "Admin view controller"],
  [/data-delete-script/, "Script delete action"],
  [/data-edit-script/, "Script edit action"],
  [/data-delete-executor/, "Executor delete action"],
  [/navigator\.clipboard\.writeText/, "Copy action"],
  [/db\.auth\.signInWithPassword/, "Login action"],
  [/db\.auth\.signUp/, "Signup action"],
  [/db\.from\("scripts"\)\.insert/, "Script insert"],
  [/db\.from\("scripts"\)\.update/, "Script update"],
  [/db\.from\("executors"\)\.insert/, "Executor insert"],
  [/db\.from\("executors"\)\.delete/, "Executor delete"],
  [/previewUrl/, "Music preview source"],
  [/musicAudio"\)\.play\(\)/, "Music playback action"]
]) assert(pattern.test(js), \`Missing feature wiring: \${label}\`);

const closeHandler = js.match(/\$\("musicSearchClose"\)\.onclick=\(\)=>\{([^}]*)\}/);
assert(closeHandler, "Music search close handler exists");
assert.match(closeHandler[1], /musicPanel.*hidden=true/, "Close hides search panel");
assert.doesNotMatch(closeHandler[1], /pause\(/, "Closing search must not pause audio");
assert.match(css, /music-now-playing\[hidden\]\{display:none!important\}/, "Player hidden state is styled");
assert.match(css, /admin-actions #showAddScript\[hidden\]/, "Inactive Admin actions are hidden");

console.log(\`PASS: \${required.length} required UI elements and core feature wiring checks.\`);
