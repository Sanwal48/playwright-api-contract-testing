import { test, expect } from "@playwright/test";
import { expectCommentContract, expectPostContract, expectTodoContract, expectUserContract } from "./contracts";

test.describe("Response contracts", () => {
  test("GET /posts returns 100 posts matching the post contract", async ({ request }) => {
    const response = await request.get("/posts");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");
    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts).toHaveLength(100);
    posts.forEach(expectPostContract);
  });

  test("GET /posts/1/comments returns comments matching the comment contract", async ({ request }) => {
    const response = await request.get("/posts/1/comments");
    expect(response.ok()).toBeTruthy();
    const comments = await response.json();
    expect(comments.length).toBeGreaterThan(0);
    for (const comment of comments) {
      expectCommentContract(comment);
      expect(comment.postId).toBe(1);
    }
  });

  test("GET /users returns users matching the user contract", async ({ request }) => {
    const users = await (await request.get("/users")).json();
    expect(users).toHaveLength(10);
    users.forEach(expectUserContract);
  });

  test("GET /todos returns todos matching the todo contract", async ({ request }) => {
    const todos = await (await request.get("/todos")).json();
    expect(todos).toHaveLength(200);
    todos.forEach(expectTodoContract);
  });
});

test.describe("Pagination and filtering", () => {
  test("pages have the requested size and expose the total count", async ({ request }) => {
    const response = await request.get("/posts", { params: { _page: 1, _limit: 10 } });
    expect(response.status()).toBe(200);
    expect(response.headers()["x-total-count"]).toBe("100");
    const page = await response.json();
    expect(page).toHaveLength(10);
    expect(page.map((p: { id: number }) => p.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  test("consecutive pages do not overlap", async ({ request }) => {
    const first = await (await request.get("/posts", { params: { _page: 1, _limit: 15 } })).json();
    const second = await (await request.get("/posts", { params: { _page: 2, _limit: 15 } })).json();
    const firstIds = new Set(first.map((p: { id: number }) => p.id));
    expect(second).toHaveLength(15);
    expect(second.some((p: { id: number }) => firstIds.has(p.id))).toBe(false);
    expect(second[0].id).toBe(16);
  });

  test("filtering by userId returns only that user's posts", async ({ request }) => {
    const posts = await (await request.get("/posts", { params: { userId: 3 } })).json();
    expect(posts.length).toBeGreaterThan(0);
    posts.forEach((p: { userId: number }) => expect(p.userId).toBe(3));
  });

  test("nested route /users/:id/todos matches the postId filter style", async ({ request }) => {
    const todos = await (await request.get("/users/2/todos")).json();
    expect(todos.length).toBeGreaterThan(0);
    todos.forEach((t: { userId: number }) => expect(t.userId).toBe(2));
  });
});

test.describe("CRUD operations", () => {
  test("POST /posts creates a resource and returns 201", async ({ request }) => {
    const payload = { title: "Contract test", body: "Created by Playwright API suite", userId: 1 };
    const response = await request.post("/posts", { data: payload });
    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject(payload);
    expect(typeof created.id).toBe("number");
  });

  test("PUT /posts/1 replaces the resource", async ({ request }) => {
    const payload = { id: 1, title: "Replaced title", body: "Replaced body", userId: 1 };
    const response = await request.put("/posts/1", { data: payload });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(payload);
  });

  test("PATCH /posts/1 updates only the provided field", async ({ request }) => {
    const response = await request.patch("/posts/1", { data: { title: "Patched title" } });
    expect(response.status()).toBe(200);
    const patched = await response.json();
    expect(patched.title).toBe("Patched title");
    expect(patched.id).toBe(1);
    expect(typeof patched.body).toBe("string");
  });

  test("DELETE /posts/1 returns 200 with an empty body", async ({ request }) => {
    const response = await request.delete("/posts/1");
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({});
  });
});

test.describe("Error handling and negative cases", () => {
  for (const path of ["/posts/9999", "/users/9999", "/comments/9999", "/does-not-exist"]) {
    test("GET " + path + " returns 404", async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(404);
    });
  }

  test("GET /posts/abc with a non-numeric id returns 404", async ({ request }) => {
    const response = await request.get("/posts/abc");
    expect(response.status()).toBe(404);
  });

  test("page beyond the last page returns an empty list", async ({ request }) => {
    const response = await request.get("/posts", { params: { _page: 999, _limit: 10 } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});
