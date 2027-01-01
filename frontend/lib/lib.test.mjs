import assert from "node:assert/strict";
import { test } from "node:test";
import { toJobQuery, withParam } from "./job-query.js";
import { safeNext } from "./safe-next.js";

test("login only returns to pages on this site", () => {
  assert.equal(safeNext("/company/add"), "/company/add");
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "", undefined]) {
    assert.equal(safeNext(bad), "/");
  }
});

test("a salary range becomes a minimum and a maximum", () => {
  assert.equal(toJobQuery({ salary: "1-50000" }), "min_salary=1&max_salary=50000");
  assert.equal(toJobQuery({ salary: "lots" }), "");
});

test("unknown and repeated parameters are ignored and text is escaped", () => {
  assert.equal(toJobQuery({ keyword: "C++ & Go", tracking: "x", page: ["1", "2"] }), "keyword=C%2B%2B+%26+Go");
});

test("a new filter starts again at page one and keeps the search", () => {
  const query = { keyword: "dev", page: "3" };
  assert.equal(withParam(query, "jobType", "Internship"), "/?keyword=dev&jobType=Internship");
  assert.equal(withParam(query, "page", 2), "/?keyword=dev&page=2");
  assert.equal(withParam({ jobType: "Internship" }, "jobType", null), "/");
});
