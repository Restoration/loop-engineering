#!/usr/bin/env node
// Tiny zero-dependency TODO CLI. Built incrementally by the loop-dev loop.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const DEFAULT_FILE =
  process.env.TODO_FILE ||
  join(dirname(fileURLToPath(import.meta.url)), ".todos.json");

export const USAGE = `todo — tiny TODO CLI

Usage:
  todo <command> [args]

Commands:
  add <text>      Add a todo
  list            List todos
  done <n>        Mark todo n complete
  rm <n>          Remove todo n
  help            Show this help
`;

// --- storage ---
export function load(file = DEFAULT_FILE) {
  if (!existsSync(file)) return [];
  try {
    const data = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function save(todos, file = DEFAULT_FILE) {
  writeFileSync(file, JSON.stringify(todos, null, 2) + "\n");
}

// --- operations (pure-ish: each takes the store file) ---
export function add(text, file = DEFAULT_FILE) {
  const todos = load(file);
  todos.push({ text, done: false });
  save(todos, file);
  return todos;
}

export function format(todos) {
  if (todos.length === 0) return "(no todos)\n";
  return (
    todos
      .map((t, i) => `${i + 1}. [${t.done ? "x" : " "}] ${t.text}`)
      .join("\n") + "\n"
  );
}

export function complete(n, file = DEFAULT_FILE) {
  const todos = load(file);
  const t = todos[n - 1];
  if (!t) throw new Error(`No todo #${n}`);
  t.done = true;
  save(todos, file);
  return todos;
}

export function remove(n, file = DEFAULT_FILE) {
  const todos = load(file);
  if (!todos[n - 1]) throw new Error(`No todo #${n}`);
  todos.splice(n - 1, 1);
  save(todos, file);
  return todos;
}

// --- CLI dispatch ---
export function run(argv) {
  const [cmd, ...rest] = argv;
  switch (cmd) {
    case "add": {
      const text = rest.join(" ").trim();
      if (!text) {
        process.stdout.write("usage: todo add <text>\n");
        return 1;
      }
      add(text);
      process.stdout.write(`Added: ${text}\n`);
      return 0;
    }
    case "list":
      process.stdout.write(format(load()));
      return 0;
    case "done": {
      const n = Number(rest[0]);
      if (!Number.isInteger(n)) {
        process.stdout.write("usage: todo done <n>\n");
        return 1;
      }
      try {
        complete(n);
        process.stdout.write(`Done #${n}\n`);
        return 0;
      } catch (e) {
        process.stdout.write(e.message + "\n");
        return 1;
      }
    }
    case "rm": {
      const n = Number(rest[0]);
      if (!Number.isInteger(n)) {
        process.stdout.write("usage: todo rm <n>\n");
        return 1;
      }
      try {
        remove(n);
        process.stdout.write(`Removed #${n}\n`);
        return 0;
      } catch (e) {
        process.stdout.write(e.message + "\n");
        return 1;
      }
    }
    case undefined:
    case "help":
    case "-h":
    case "--help":
      process.stdout.write(USAGE);
      return 0;
    default:
      process.stdout.write(`Unknown command: ${cmd}\n\n` + USAGE);
      return 0;
  }
}

// Entry point when run directly (not when imported by tests).
if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(run(process.argv.slice(2)));
}
