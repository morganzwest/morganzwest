// Fetches the last year of contribution counts and redraws the three images. No dependencies.
// usage: GITHUB_TOKEN=... node scripts/build.mjs <output folder>
import { mkdirSync, writeFileSync } from "node:fs";
import { field } from "./draw.mjs";

const LOGIN = "morganzwest", out = process.argv[2] || "images";
// The projects under the threads. `kind` picks the model in model.mjs: gate, hall or grid.
const PROJECTS = [
  { name: "Weir", kind: "gate", text: "The control layer for AI agents. Every action is checked, approved and recorded.", meta: "TypeScript, early preview" },
  { name: "hsemulator", kind: "hall", text: "Test HubSpot workflow code on your own machine before it reaches a live portal.", meta: "Rust, on Scoop and Winget" },
  { name: "Snapdoku", kind: "grid", text: "Solves a Sudoku, explains each step in plain words and generates new puzzles.", meta: "Python, in progress" },
];

async function ask(query) {
  for (let go = 1; ; go++) {
    try {
      const r = await fetch("https://api.github.com/graphql", { method: "POST", signal: AbortSignal.timeout(30000), headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-readme" }, body: JSON.stringify({ query: `{user(login:"${LOGIN}"){${query}}}` }) });
      const j = await r.json(); if (!r.ok || j.errors) throw new Error(`GitHub said ${r.status}: ${JSON.stringify(j.errors || j.message)}`);
      return j.data.user;
    } catch (e) { if (go === 3) throw e; await new Promise((f) => setTimeout(f, go * 3000)); }
  }
}

// Each week is [first day, all contributions, private contributions]. Only counts are ever read.
const cal = (await ask("contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}")).contributionsCollection.contributionCalendar.weeks.slice(-53);
const weeks = cal.map(({ contributionDays: d }) => ({ a: d[0].date, b: d.at(-1).date, all: d.reduce((n, x) => n + x.contributionCount, 0) }));
for (let i = 0; i < weeks.length; i += 18) {
  const part = weeks.slice(i, i + 18), got = await ask(part.map((w, k) => `w${k}:contributionsCollection(from:"${w.a}T00:00:00Z",to:"${w.b}T23:59:59Z"){restrictedContributionsCount}`).join(" "));
  part.forEach((w, k) => (w.shut = Math.min(w.all, got[`w${k}`].restrictedContributionsCount)));
}
const data = weeks.map((w) => [w.a, w.all, w.shut]), total = data.reduce((n, w) => n + w[1], 0), priv = data.reduce((n, w) => n + w[2], 0);
// Stop rather than replace good images with wrong ones.
if (data.length < 52 || !total) throw new Error(`Unexpected calendar: ${data.length} weeks, ${total} contributions`);
if (!priv) throw new Error("No private contributions reported. Check that the profile setting to include private contributions is still on.");

mkdirSync(out, { recursive: true });
// GitHub's own script ignores any width rule on a source that also names a theme, so the phone image carries both themes itself.
for (const [name, theme, narrow] of [["wide-dark", "dark", false], ["wide-light", "light", false], ["phone", "auto", true]]) writeFileSync(`${out}/profile-${name}.svg`, field(data, { total, priv }, theme, narrow, PROJECTS));
console.log(`${total} contributions, ${priv} private, ${data.length} weeks`);
