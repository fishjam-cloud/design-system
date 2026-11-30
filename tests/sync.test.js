// `pnpm sync` into a throwaway repository, then the check it leaves behind: passes as copied, fails after a hand
// edit. Needs packages/css/dist (`pnpm build`).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");
const node = (args, cwd) =>
  spawnSync(process.execPath, args, { cwd, encoding: "utf8" });

test("sync copies the files and the check guards them", () => {
  const repo = fs.mkdtempSync(
    path.join(os.tmpdir(), "fishjam-design-system-sync-"),
  );
  try {
    fs.mkdirSync(path.join(repo, "app"));
    fs.writeFileSync(path.join(repo, "app/.prettierignore"), "dist\n");
    fs.writeFileSync(
      path.join(repo, "app/package.json"),
      JSON.stringify({ dependencies: { "class-variance-authority": "1" } }),
    );
    fs.writeFileSync(
      path.join(repo, "fishjam-design-system.json"),
      JSON.stringify({
        version: "0.0.0",
        apps: [
          {
            dir: "app",
            css: [
              {
                path: "src/fishjam.css",
                parts: ["fonts", "tokens", "tailwind", "primitives@components"],
              },
            ],
            components: {
              dir: "src/ui",
              items: ["button", { name: "sonner", file: "toaster.tsx" }],
            },
          },
        ],
      }),
    );

    const sync = node([path.join(ROOT, "scripts/sync.mjs"), repo], ROOT);
    assert.equal(sync.status, 0, sync.stderr);
    assert.match(sync.stderr, /needs: @radix-ui\/react-slot, sonner/);

    const css = fs.readFileSync(path.join(repo, "app/src/fishjam.css"), "utf8");
    assert.match(
      css,
      /^\/\* fishjam-design-system \d+\.\d+\.\d+ · fonts, tokens/,
    );
    assert.match(css, /@layer components \{\n\/\* Fishjam CSS primitives/);
    assert.match(css, /url\("\.\/fonts\/dm-sans\.woff2"\)/);
    for (const file of ["dm-sans.woff2", "OFL.txt"])
      assert.ok(fs.existsSync(path.join(repo, "app/src/fonts", file)), file);
    assert.ok(fs.existsSync(path.join(repo, "app/src/ui/toaster.tsx")));
    assert.match(
      fs.readFileSync(path.join(repo, "app/.prettierignore"), "utf8"),
      /src\/fishjam\.css/,
    );

    const check = path.join(repo, "scripts/fishjam-design-system-check.mjs");
    const ok = node([check], repo);
    assert.equal(ok.status, 0, ok.stderr);
    assert.match(ok.stdout, /5 files as synced/);

    fs.appendFileSync(path.join(repo, "app/src/ui/button.tsx"), "// tweak\n");
    const edited = node([check], repo);
    assert.equal(edited.status, 1);
    assert.match(edited.stderr, /app\/src\/ui\/button\.tsx: edited by hand/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
