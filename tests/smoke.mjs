import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const html=readFileSync("index.html","utf8");
const js=readFileSync("app.js","utf8");
const css=readFileSync("style.css","utf8");
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
const required=["adminDialog","adminCloseMobile","loginArea","adminArea","adminOverview","adminContentGrid","adminScripts","adminExecutors","adminProposals","showAddScript","showAddExecutor","saveScript","saveExecutor","scriptGrid","mobileExecutors","pcExecutors","musicPanel","musicToggle","musicSearch","musicSearchBtn","musicSearchClose","musicResults","musicNowPlaying","musicAudio","musicArtwork","musicTrackTitle","musicTrackArtist","scriptCodeDialog","copyScriptCode","accountDialog"];
for(const id of required) assert.ok(ids.has(id),"Missing HTML id: "+id);
const checks=[
[/function setAdminView\(view\)/,"Admin navigation"],
[/data-delete-script/,"Script deletion"],
[/data-edit-script/,"Script editing"],
[/data-edit-executor/,"Executor editing control"],
[/function safeHttpUrl\(/,"HTTPS URL validation"],
[/data-delete-executor/,"Executor deletion"],
[/data-edit-executor/,"Executor editing"],
[/db\.from\("executors"\)\.update/,"Executor update"],
[/navigator\.clipboard\.writeText/,"Copy script"],
[/db\.auth\.signInWithPassword/,"Login"],
[/\$\("adminEmail"\)\.value\.trim\(\)/,"Admin login reads email field"],
[/\$\("adminPassword"\)\.value/,"Admin login reads password field"],
[/\$\("adminDialog"\)\.showModal\(\)/,"Admin button opens login dialog"],
[/Tài khoản này không có quyền Admin\./,"Admin role is checked after login"],
[/db\.auth\.signUp/,"Registration"],
[/db\.from\("scripts"\)\.insert/,"Script creation"],
[/db\.from\("scripts"\)\.update/,"Script update"],
[/db\.from\("executors"\)\.insert/,"Executor creation"],
[/db\.from\("executors"\)\.delete/,"Executor deletion"],
[/previewUrl/,"Music preview lookup"],
[/musicAudio"\)\.play\(\)/,"Music playback"]
];
for(const [pattern,label] of checks) assert.ok(pattern.test(js),"Missing feature: "+label);
const close=js.match(/\$\("musicSearchClose"\)\.onclick=\(\)=>\{([^}]*)\}/);
assert.ok(close,"Music search close handler missing");
assert.match(close[1],/musicPanel.*hidden=true/);
assert.doesNotMatch(close[1],/pause\(/,"Closing search must not pause audio");
assert.match(css,/music-now-playing/,"Persistent player styles missing");
assert.ok(ids.has("dataStatus"),"Data-load error state exists");
assert.match(js,/scripts=\[\]/,"No misleading hard-coded script fallback");
console.log("PASS: "+required.length+" HTML elements and "+checks.length+" feature wiring checks.");
