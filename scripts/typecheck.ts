// vendor/anti-slop is an unchanged upstream submodule, so its own type errors
// can't be fixed here. Report only the errors in our own files.
const proc = Bun.spawn(["bunx", "tsc", "--noEmit", "--pretty", "false"], {
  stdout: "pipe",
  stderr: "inherit",
});

const output = await new Response(proc.stdout).text();
const exitCode = await proc.exited;

let ours = false;
let skipped = 0;
const lines: string[] = [];

for (const line of output.split("\n")) {
  const file = /^(\S.*?)\(\d+,\d+\): error /.exec(line)?.[1];

  if (file !== undefined) {
    ours = !file.startsWith("vendor/");

    if (!ours) skipped += 1;
  } else if (line.startsWith("error ")) {
    ours = true;
  }

  if (ours && line.trim() !== "") lines.push(line);
}

if (lines.length > 0) console.error(lines.join("\n"));

if (skipped > 0) {
  console.warn(`Ignored ${skipped} type error(s) inside vendor/anti-slop.`);
}

if (lines.length > 0 || (exitCode !== 0 && skipped === 0)) {
  process.exitCode = 1;
}
