const PASSED_THROUGH = ["keyword", "location", "page", "jobType", "education", "experience"];

/** Translate the home page's address into the query the Django API expects. */
export function toJobQuery(query) {
  const params = new URLSearchParams();
  for (const name of PASSED_THROUGH) {
    if (typeof query[name] === "string" && query[name]) params.set(name, query[name]);
  }
  const range = /^(\d+)-(\d+)$/.exec(query.salary);
  if (range) {
    params.set("min_salary", range[1]);
    params.set("max_salary", range[2]);
  }
  return params.toString();
}

/** Change one part of the address. Any change other than the page goes back to page one. */
export function withParam(query, name, value) {
  const params = new URLSearchParams(query);
  if (name !== "page") params.delete("page");
  if (value) params.set(name, value);
  else params.delete(name);
  const text = params.toString();
  return text ? `/?${text}` : "/";
}
