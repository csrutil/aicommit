async function run(args: string[]): Promise<string> {
  const proc = Bun.spawn(["git", ...args], {
    stdout: "pipe",
    stderr: "pipe",
  });

  const exitCode = await proc.exited;
  const stdout = await new Response(proc.stdout).text();
  const stderr = await new Response(proc.stderr).text();

  if (exitCode !== 0) {
    throw new Error(stderr || `git ${args[0]} failed`);
  }

  return stdout.trimEnd();
}

export async function hasChanges(): Promise<boolean> {
  const output = await run(["status", "--short"]);
  return output.length > 0;
}

export async function hasStagedChanges(): Promise<boolean> {
  const output = await run(["diff", "--cached", "--name-only"]);
  return output.length > 0;
}

export async function stageAll(): Promise<void> {
  await run(["add", "."]);
}

export async function getStagedDiff(): Promise<string> {
  return run(["diff", "--staged"]);
}

export async function commit(message: string): Promise<void> {
  await run(["commit", "-m", message]);
}
