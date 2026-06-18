import { test } from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { rmSync, existsSync } from "node:fs";
import { load, save, add, format, complete, remove } from "../todo.js";

// Each test gets an isolated store file, named by pid + a counter (no RNG needed).
let counter = 0;
function tmpStore() {
  const f = join(tmpdir(), `todo-test-${process.pid}-${counter++}.json`);
  if (existsSync(f)) rmSync(f);
  return f;
}

// Task 2 — storage layer
test("save→load round-trips an item", () => {
  const f = tmpStore();
  save([{ text: "buy milk", done: false }], f);
  assert.deepEqual(load(f), [{ text: "buy milk", done: false }]);
  rmSync(f);
});

test("load returns [] when file is missing", () => {
  assert.deepEqual(load(tmpStore()), []);
});

// Task 3 — add
test("add appends a todo and persists it", () => {
  const f = tmpStore();
  add("first", f);
  add("second", f);
  assert.deepEqual(load(f), [
    { text: "first", done: false },
    { text: "second", done: false },
  ]);
  rmSync(f);
});

// Task 4 — list/format
test("format numbers todos with status markers", () => {
  const out = format([
    { text: "a", done: false },
    { text: "b", done: true },
  ]);
  assert.equal(out, "1. [ ] a\n2. [x] b\n");
  assert.equal(format([]), "(no todos)\n");
});

// Task 5 — done
test("complete flips status to done", () => {
  const f = tmpStore();
  add("task", f);
  complete(1, f);
  assert.equal(load(f)[0].done, true);
  assert.throws(() => complete(99, f), /No todo #99/);
  rmSync(f);
});

// Task 6 — rm
test("remove deletes a todo and keeps indices valid", () => {
  const f = tmpStore();
  add("a", f);
  add("b", f);
  add("c", f);
  remove(2, f);
  assert.deepEqual(load(f).map((t) => t.text), ["a", "c"]);
  assert.throws(() => remove(99, f), /No todo #99/);
  rmSync(f);
});
