import { test } from "node:test";
import assert from "node:assert/strict";
import { run, USAGE } from "../todo.js";

test("no command prints usage and returns 0", () => {
  const code = run([]);
  assert.equal(code, 0);
  assert.match(USAGE, /Usage:/);
});
