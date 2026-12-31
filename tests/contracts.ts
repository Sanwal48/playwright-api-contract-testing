import { expect } from "@playwright/test";

export type Json = Record<string, unknown>;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function expectPostContract(post: unknown): void {
  expect(isObject(post), "post is an object").toBe(true);
  const p = post as Json;
  expect(Object.keys(p).sort()).toEqual(expect.arrayContaining(["body", "id", "title", "userId"]));
  expect(typeof p.userId).toBe("number");
  expect(typeof p.id).toBe("number");
  expect(typeof p.title).toBe("string");
  expect(typeof p.body).toBe("string");
  expect((p.title as string).length).toBeGreaterThan(0);
}

export function expectCommentContract(comment: unknown): void {
  expect(isObject(comment), "comment is an object").toBe(true);
  const c = comment as Json;
  expect(typeof c.postId).toBe("number");
  expect(typeof c.id).toBe("number");
  expect(typeof c.name).toBe("string");
  expect(typeof c.body).toBe("string");
  expect(c.email as string).toMatch(EMAIL);
}

export function expectUserContract(user: unknown): void {
  expect(isObject(user), "user is an object").toBe(true);
  const u = user as Json;
  for (const key of ["id", "name", "username", "email", "address", "phone", "website", "company"]) {
    expect(u, "user has " + key).toHaveProperty(key);
  }
  expect(typeof u.id).toBe("number");
  expect(u.email as string).toMatch(EMAIL);
  expect(isObject(u.address)).toBe(true);
  const address = u.address as Json;
  for (const key of ["street", "suite", "city", "zipcode", "geo"]) {
    expect(address, "address has " + key).toHaveProperty(key);
  }
  expect(isObject(address.geo)).toBe(true);
  expect(typeof (address.geo as Json).lat).toBe("string");
  expect(typeof (address.geo as Json).lng).toBe("string");
}

export function expectTodoContract(todo: unknown): void {
  expect(isObject(todo), "todo is an object").toBe(true);
  const t = todo as Json;
  expect(typeof t.userId).toBe("number");
  expect(typeof t.id).toBe("number");
  expect(typeof t.title).toBe("string");
  expect(typeof t.completed).toBe("boolean");
}
