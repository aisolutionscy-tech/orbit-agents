import { expect, test } from "@playwright/test";
import {
  apiErrorSchema,
  capabilitiesSchema,
  healthSchema,
} from "@orbit/contracts";

test.use({ trace: "on" });

test("navigates the demo shell and checks health and fail-closed capabilities", async ({
  page,
  request,
}, testInfo) => {
  const health = await request.get("http://127.0.0.1:3000/health");
  expect(health.ok()).toBe(true);
  expect(healthSchema.parse(await health.json()).status).toBe("ok");
  const unauthorized = await request.get(
    "http://127.0.0.1:3000/api/v1/capabilities",
  );
  expect(unauthorized.status()).toBe(401);
  expect(apiErrorSchema.parse(await unauthorized.json()).code).toBe(
    "unauthorized",
  );

  const demo = capabilitiesSchema.parse({
    providers: [
      { id: "fake", name: "Fake provider", availability: "demo_unavailable" },
    ],
  });
  await page.route("**/api/v1/capabilities", (route) =>
    route.fulfill({ json: demo }),
  );
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("API available");
  await expect(
    page.getByText("Fake provider: demo / unavailable"),
  ).toBeVisible();
  const screenshot = testInfo.outputPath("principal-flow.png");
  await page.screenshot({
    path: screenshot,
    fullPage: true,
    animations: "disabled",
  });
  await testInfo.attach("principal-flow", {
    path: screenshot,
    contentType: "image/png",
  });
  for (const name of ["Workspace", "Agents", "Projects", "Settings"]) {
    await page.getByRole("button", { name }).click();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }
});
