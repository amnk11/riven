import { expect, it } from "vitest";
import { getWebOrigins } from "../../auth/origins";

const production = ["https://rivenforms.in", "https://www.rivenforms.in"];

it.each(production)("supports credentialed requests after redirect from %s", origin => {
  const origins = getWebOrigins({ NODE_ENV: "production", NEXT_PUBLIC_APP_URL: origin + "/" });
  expect(origins.sort()).toEqual(production);
});

it("keeps API, preview, and unconfigured origins outside the production pair", () => {
  expect(getWebOrigins({
    NODE_ENV: "production",
    CLIENT_URL: "https://preview.example.com/",
    NEXT_PUBLIC_APP_URL: "https://rivenforms.in.example.com",
    NEXT_PUBLIC_API_URL: "https://api.rivenforms.in",
  })).toEqual(["https://preview.example.com", "https://rivenforms.in.example.com"]);
  expect(getWebOrigins({ NODE_ENV: "production" })).toEqual([]);
  expect(getWebOrigins({ NODE_ENV: "development" })).toContain("http://localhost:3000");
});
