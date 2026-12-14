// Run from the project root against the built app. All browser requests are intercepted.
// The only API accepted is the test fixture host. No server or real account is used.
import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";

const native = process.argv.includes("--native");
if (!fs.existsSync(native ? ".next-native/index.html" : ".next/server/app/index.html"))
  throw Error("Build the selected target before testing.");
const executablePath =
  process.env.CHROME_PATH ||
  (process.platform === "win32"
    ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
    : process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "/usr/bin/google-chrome");
const browser = await chromium.launch({ executablePath, headless: true });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  timezoneId: "America/New_York",
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
const user = {
  id: "demo",
  email: "preview@example.com",
  user_metadata: { wiwi_onboarding_version: 1 },
};
const settings = { tax_rate: 0.15, gas_price: 3.5, mpg: 25, weekly_goal: 600 };
const profile = { preferred_language: "en", plan: "free" };
const date = new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" })),
  monday = new Date(date);
monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
let rows = [
  ["Uber Eats", 140, 5, 60],
  ["DoorDash", 102, 4, 33],
  ["Lyft", 193, 6, 82],
  ["Uber", 89, 3, 37],
  ["Instacart", 75, 2, 12],
].map(([app_name, gross_earnings, hours_worked, miles_driven], i) => {
  let d = new Date(monday);
  d.setDate(d.getDate() + [4, 3, 2, 1, 0][i]);
  return {
    id: String(i + 1),
    app_name,
    gross_earnings,
    hours_worked,
    miles_driven,
    shift_date: d.toLocaleDateString("sv-SE"),
    tax_rate_snapshot: 0.15,
    mpg_snapshot: 25,
    gas_price_snapshot: 3.5,
    other_expenses: i === 1 ? 5 : 0,
  };
});
const origin = "https://local.test";

await page.route("**/*", async (r) => {
  const req = r.request(),
    u = new URL(req.url()),
    path = decodeURIComponent(u.pathname),
    method = req.method();
  if (path.includes("..") || path.includes("\\")) return r.abort();
  if (u.origin === origin) {
    let f;
    if (native) {
      f = ".next-native" + path;
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory())
        f = f.replace(/\/$/, "") + "/index.html";
    } else {
      f = path.startsWith("/_next/")
        ? path.replace("/_next/", ".next/")
        : ".next/server/app" +
          (path === "/" ? "/index" : path) +
          (req.headers().rsc ? ".rsc" : ".html");
    }
    if (fs.existsSync(f))
      return r.fulfill({
        path: f,
        ...(/\.(rsc|txt)$/.test(f) ? { contentType: "text/x-component" } : {}),
      });
    return r.fulfill({ status: 404, body: "" });
  }
  if (u.hostname !== "wiwi-preview.supabase.co") return r.abort();
  const data = req.postData() ? req.postDataJSON() : {};
  const send = (json) => r.fulfill({ json, headers: { "Access-Control-Allow-Origin": "*" } });
  if (path.endsWith("/token"))
    return send({
      user,
      access_token: "demo.test.token",
      expires_in: 3600,
      token_type: "bearer",
      refresh_token: "demo",
    });
  if (path.endsWith("/user")) return send(user);
  if (path.endsWith("/profiles")) return send(Object.assign(profile, data));
  if (path.endsWith("/user_settings")) return send(Object.assign(settings, data));
  if (path.endsWith("/shifts")) {
    const id = u.searchParams.get("id")?.slice(3);
    const row = rows.find((a) => a.id === id);
    if (method === "POST") {
      const item = { ...data, id: "abc" };
      rows.unshift(item);
      return send(item);
    }
    if (method === "PATCH") return send(Object.assign(row, data));
    if (method === "DELETE") {
      rows = rows.filter((a) => a.id !== id);
      return send([]);
    }
    return send(id ? [row] : rows);
  }
  return send([]);
});
page.setDefaultTimeout(12000);
const goto = async (routeName) => {
  await page.goto(origin + "/" + routeName + (routeName && native ? "/" : ""));
  await page.getByRole("main").first().waitFor();
  await page.waitForFunction(() => document.readyState === "complete");
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
  if (
    ["dashboard", "add-shift", "history", "insights", "settings", "pro"].includes(routeName)
  ) {
    await page.locator(".workspace h1:visible").first().waitFor();
    await page.locator('html[lang="' + profile.preferred_language + '"]').waitFor();
    if (routeName === "settings")
      await page.waitForFunction(
        () => document.querySelector("#settings-weekly-goal")?.value !== ""
      );
  }
};
const checkWidth = async (name) => {
  const width = page.viewportSize().width;
  const excess = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  if (excess) errors.push(name + " at " + width + " overflow " + excess);
};
const button = (name) => page.getByRole("button", { name, exact: true });
const screen = async (width, height) => page.setViewportSize({ width, height });
try {
  await goto("");
  await checkWidth("home");
  await screen(1320, 850);
  await checkWidth("home");
  await page.locator("input[type=range]").first().press("ArrowRight");
  assert((await page.locator(".fare").innerText()).includes("22.97"));
  await button("Reset").click();
  await goto("login");
  await checkWidth("login");
  await screen(390, 844);
  await checkWidth("login");
  await page.fill("#login-email", "preview@example.com");
  await page.fill("#login-password", "fake-sample");
  await page.locator("[type=submit]").click();
  await page.waitForURL(/dashboard/);
  await page.waitForSelector(".meter");
  await checkWidth("dash");
  await page.locator(".week-bars button").nth(4).click();
  assert((await page.locator(".ledger .net").innerText()).includes("110.60"));
  await button("Show week").click();
  assert((await page.locator(".phone-tabs [aria-current]").innerText()) === "Home");
  await goto("add-shift");
  await button("Save shift").click();
  await page.waitForSelector("[role=status]");
  await page.selectOption("#shift-app", "DoorDash");
  await page.fill("#shift-gross-earnings", "140");
  await page.fill("#shift-hours-worked", "5");
  await page.fill("#shift-miles-driven", "60");
  await page.fill("#shift-other-expenses", "2");
  assert((await page.locator(".slip").innerText()).includes("21.72"));
  await button("Save shift").click();
  await page.waitForURL(/dashboard/);
  assert.equal(rows.length, 6);
  await goto("history");
  await page.fill("#history-search", "DoorDash");
  assert.equal(await page.locator(".record").count(), 2);
  await page.locator(".record-line a").first().click();
  await page.waitForSelector("#shift-gross-earnings");
  await page.fill("#shift-gross-earnings", "160");
  await button("Save changes").click();
  await page.waitForURL(/dashboard|history/);
  assert.equal(rows[0].gross_earnings, 160);
  await goto("history");
  await button("Delete").first().click();
  await page.keyboard.press("Escape");
  assert.equal(rows.length, 6);
  await button("Delete").first().click();
  await page.locator("dialog").getByRole("button", { name: "Delete", exact: true }).click();
  await page.waitForSelector("dialog", { state: "detached" });
  assert.equal(rows.length, 5);
  await goto("settings");
  await page.fill("#settings-tax-rate", "7");
  await page.fill("#settings-weekly-goal", "650");
  await button("Save settings").click();
  await page.getByRole("status").filter({ hasText: "Settings saved." }).waitFor();
  assert.equal(settings.weekly_goal, 650);
  assert.equal(settings.tax_rate, 0.07);
  await page.locator(".masthead .brand").click();
  await page.waitForURL(/\/dashboard\/?$/);
  await page.waitForSelector(".meter");
  await goto("settings");
  assert.equal(await page.inputValue("#settings-tax-rate"), "7");
  await button("Account").click();
  await page
    .locator(".settings-grid:visible")
    .getByRole("button", { name: "Español", exact: true })
    .click();
  await page.locator("html[lang=es]").waitFor();
  await page
    .locator(".settings-grid:visible")
    .getByRole("button", { name: "English", exact: true })
    .click();
  await page.locator("html[lang=en]").waitFor();
  await button("Help").click();
  await page.locator(".settings-grid:visible button").first().click();
  await page.waitForSelector(".lesson");
  await checkWidth("lesson");
  for (let i = 0; i < 6; i++) await button("Next").click();
  await button("Start using WIWI").click();
  console.log("Flows passed");
  for (const lang of ["en", "es"]) {
    profile.preferred_language = lang;
    profile.plan = "pro";
    for (const route of [
      "dashboard",
      "history",
      "add-shift",
      "insights",
      "settings",
      "signup",
      "support",
      "privacy",
      "terms",
      "forgot-password",
      "pro",
      "delete-account",
      "",
    ]) {
      await goto(route);
      await page.locator('html[lang="' + lang + '"]').waitFor();
      for (const [w, h] of [
        [320, 568],
        [360, 640],
        [390, 844],
        [768, 1024],
        [1024, 768],
        [1320, 850],
      ]) {
        await screen(w, h);
        await checkWidth(lang + (route || "main"));
      }
      if (route === "insights") {
        await page.locator(".rank button").last().click();
        assert.equal(
          await page.locator(".rank button").last().getAttribute("aria-pressed"),
          "true"
        );
      }
    }
  }
  profile.plan = "pro";
  profile.preferred_language = "en";
  await goto("add-shift");
  await page.waitForSelector("#shift-notes");
  await goto("pro");
  await checkWidth("proUser");
  rows = [];
  profile.plan = "free";
  user.user_metadata.wiwi_onboarding_version = 0;
  await page.evaluate(() => localStorage.removeItem("wiwi:tutorial:demo"));
  await goto("dashboard");
  await page.waitForSelector(".lesson");
  await button("Skip tutorial").click();
  await page.getByText("No shifts yet", { exact: true }).first().waitFor();
  await checkWidth("empty");
  assert.deepEqual(errors, []);
  console.log("Layout checks passed on six widths in English and Spanish.");
} catch (e) {
  console.log(e, page.url(), (await page.locator("body").innerText()).slice(0, 650));
  process.exitCode = 1;
} finally {
  await browser.close();
}
