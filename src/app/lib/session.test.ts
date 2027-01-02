import { beforeEach, describe, expect, it } from "vitest";
import { readStoredUser } from "./session";

const user = {
  id: "u1",
  name: "Ada",
  email: "ada@example.com",
  role: "user",
  avatarSeed: "s",
  avatarUrl: null,
  permissions: [],
};
const store = (value: unknown) =>
  localStorage.setItem(
    "user",
    typeof value === "string" ? value : JSON.stringify(value),
  );

describe("readStoredUser", () => {
  beforeEach(() => localStorage.setItem("access_token", "token"));

  it("returns the stored user while there is a token", () => {
    store(user);
    expect(readStoredUser()).toEqual(user);
    localStorage.removeItem("access_token");
    expect(readStoredUser()).toBeNull();
  });

  it.each([undefined, null, ""])(
    "names a user with name %j by email",
    (name) => {
      store({ ...user, name });
      expect(readStoredUser()?.name).toBe("ada@example.com");
    },
  );

  it.each([
    "undefined",
    "{broken",
    {},
    { user },
    { ...user, permissions: null },
  ])("treats %j as signed out", (value) => {
    store(value);
    expect(readStoredUser()).toBeNull();
  });
});
