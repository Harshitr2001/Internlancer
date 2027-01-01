/** Only allow a path on this site as the place to go after logging in. */
export function safeNext(next) {
  const isLocalPath = typeof next === "string" && /^\/(?![/\\])/.test(next);
  return isLocalPath ? next : "/";
}
