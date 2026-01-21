import { createProvider } from "./ai";
import { loadConfig } from "./config";
import {
  commit,
  getStagedDiff,
  hasChanges,
  hasStagedChanges,
  stageAll,
} from "./git";

const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function spinner(text: string): () => void {
  let i = 0;
  const id = setInterval(() => {
    process.stdout.write(`\r${dim(frames[i++ % frames.length])} ${dim(text)}`);
  }, 80);
  return () => {
    clearInterval(id);
    process.stdout.write("\r\x1b[K");
  };
}

async function main() {
  const config = await loadConfig();

  // Check for changes
  if (!(await hasChanges())) {
    console.log("Nothing to commit.");
    process.exit(0);
  }

  // Stage all if nothing staged
  if (!(await hasStagedChanges())) {
    await stageAll();
  }

  // Get staged diff
  let diff = await getStagedDiff();
  if (!diff) {
    console.log("No staged changes.");
    process.exit(0);
  }

  // Truncate large diffs
  if (diff.length > 8000) {
    diff = `${diff.slice(0, 8000)}\n\n[truncated]`;
  }

  // Generate commit message
  const provider = createProvider(config);
  const prompt = `${config.prompt}\n\n${diff}`;

  const stop = spinner("Generating commit message...");
  let message: string;
  try {
    message = await provider.generate(prompt);
  } finally {
    stop();
  }

  console.log(`\n  ${bold(message)}\n`);

  // Commit
  if (config.confirm) {
    await commit(message);
    console.log(green("✓ Committed"));
  } else {
    process.stdout.write(dim("Press Enter to commit, Ctrl+C to cancel..."));
    for await (const _ of console) {
      await commit(message);
      console.log(`\r\x1b[K${green("✓ Committed")}`);
      break;
    }
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
