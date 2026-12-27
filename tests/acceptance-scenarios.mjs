import { expect } from "@playwright/test";
import { unzipSync } from "fflate";

const filenames = ["AGENTS.md", "PRD.md", "ARCHITECTURE.md", "PLAN.md", "TASKS.md", "PROGRESS.md", "DECISIONS.md"];

export async function verifyAdditionalScenarios(page, origin) {
  const api = page.request;
  const headers = { origin };
  const collection = origin + "/api/projects";

  async function create(name, idea, requirement, titles = ["Build and verify the saved workflow"]) {
    const response = await api.post(collection, { headers, data: { name, idea } });
    expect(response.status()).toBe(201);
    let saved = await response.json();
    const endpoint = collection + "/" + saved.project.id;
    const url = origin + "/projects/" + saved.project.id;
    const get = async suffix => {
      const response = await api.get(endpoint + suffix);
      expect(response.status()).toBe(200);
      return response.json();
    };
    const change = async (action, payload, expected = 200) => {
      const response = await api.patch(endpoint, { headers, data: { revision: saved.project.revision, action, payload } });
      expect(response.status()).toBe(expected);
      if (expected === 200) saved = await response.json();
      return saved.blueprint;
    };
    await change("brief", { goal: idea, confirmGoal: true });
    const req = (await change("draft", {
      kind: "requirement", id: null, value: { text: requirement, reason: null },
    })).requirements[0].id;
    await change("acceptRequirement", { id: req });
    await change("draft", { kind: "architecture", id: null, value: {
      stack: [{ technology: "TypeScript", reason: "Check saved fields at build time." }],
      modules: [{ name, responsibility: "Store and show saved entries." }],
      folders: "src/app/",
      flow: ["Validate the form.", "Save the entry.", "Show the saved entry."],
    } });
    await change("approveArchitecture", { useDraft: true });
    for (const title of titles) {
      await change("draft", { kind: "task", id: null, value: {
        title, requirementIds: [req], checks: ["Save an entry and verify it appears after reopening."], prerequisiteIds: [],
      } });
    }

    async function download(item, expected = 200) {
      const manifest = await get("/exports");
      const { digest } = manifest.items.find(entry => entry.item === item);
      const response = await api.post(endpoint + "/download", { headers, data: { item, digest, revision: manifest.revision } });
      expect(response.status()).toBe(expected);
      return response;
    }

    async function roundTrip() {
      const reopened = await get("");
      expect(reopened.blueprint).toEqual(saved.blueprint);
      const zip = unzipSync(await (await download("ZIP")).body());
      expect(Object.keys(zip)).toEqual(filenames);
      for (const item of filenames) {
        const response = await api.get(endpoint + "/preview", { params: { item } });
        expect(response.status()).toBe(200);
        const preview = await response.json();
        expect(preview.incomplete).toBe(false);
        expect(preview.text).toEqual(Buffer.from(zip[item]).toString("utf8"));
        expect(Buffer.from(zip[item])).toEqual(await (await download(item)).body());
      }
      const prd = Buffer.from(zip["PRD.md"]).toString("utf8");
      expect(prd).toContain(saved.blueprint.requirements[0].approved.text);
      return zip;
    }

    return { req, change, get, download, roundTrip, url, tasks: saved.blueprint.tasks };
  }

  const study = await create("Study planner", "Schedule review sessions.",
    "Students can schedule a review session.", ["Save a study session", "Show upcoming sessions"]);
  const [first, second] = study.tasks;
  async function prerequisites(task, ids) {
    return study.change("draft", { kind: "task", id: task.id, value: { ...task.draft, prerequisiteIds: ids } });
  }
  await prerequisites(first, [crypto.randomUUID()]);
  await study.change("approveTasks", {}, 422);
  await study.download("ZIP", 422);
  await prerequisites(first, [second.id]);
  await prerequisites(second, [first.id]);
  await study.change("approveTasks", {}, 422);
  await page.goto(study.url + "/tasks");
  await expect(page.getByText(/Circular prerequisites/)).toHaveCount(2);
  await study.download("ZIP", 422);
  await prerequisites(first, []);
  await study.change("approveTasks", {});
  const studyFiles = await study.roundTrip();
  const order = Buffer.from(studyFiles["PLAN.md"]).toString();
  expect(order.indexOf(first.id)).toBeLessThan(order.indexOf(second.id));

  const habit = await create("Habit tracker", "Track daily walks.", "Members can log a completed walk.");
  await habit.change("approveTasks", {});
  await habit.change("status", { id: habit.tasks[0].id, status: "done" });
  await page.goto(habit.url + "/tasks");
  const status = page.getByLabel("Status");
  await expect(status).toHaveValue("done");
  const done = await habit.roundTrip();
  await habit.change("status", { id: habit.tasks[0].id, status: "todo" });
  await page.reload();
  await expect(status).toHaveValue("todo");
  const reopened = await habit.roundTrip();
  expect(Buffer.from(reopened["PROGRESS.md"]).toString()).toContain("self-reported");
  expect(Buffer.from(reopened["PROGRESS.md"]).toString()).toContain("To do");
  for (const item of filenames.filter(item => item !== "PROGRESS.md"))
    expect(Buffer.from(reopened[item])).toEqual(Buffer.from(done[item]));

  const recipe = await create("Recipe organizer", "Save a lentil soup recipe.",
    "Cooks can save the ingredients for lentil soup.");
  await recipe.change("approveTasks", {});
  await page.goto(habit.url + "/exports");
  await expect(page.locator("pre")).toContainText("completed walk");
  await page.getByRole("link", { name: "DevBlueprint / Projects" }).click();
  await page.getByRole("link").filter({ has: page.getByRole("heading", { name: "Recipe organizer", exact: true }) }).click();
  await expect(page.getByRole("heading", { name: "Recipe organizer" })).toBeVisible();
  await page.getByRole("link", { name: "Review requirements" }).click();
  await page.getByRole("link", { name: "Review architecture" }).click();
  await page.getByRole("link", { name: "Review tasks" }).click();
  await page.getByRole("link", { name: "View exports" }).click();
  await expect(page.locator("pre")).toContainText("lentil soup");
  await expect(page.locator("pre")).not.toContainText("completed walk");
  const recipeZip = await recipe.roundTrip();
  for (const content of Object.values(recipeZip))
    expect(Buffer.from(content).toString()).not.toContain("completed walk");

  const calendar = await create("Club calendar", "Schedule club meetings.", "Only organizers can cancel meetings.");
  await calendar.change("approveTasks", {});
  await calendar.change("status", { id: calendar.tasks[0].id, status: "done" });
  const originalFiles = await calendar.roundTrip();
  const revised = "Organizers and moderators can cancel meetings.";
  await calendar.change("draft", { kind: "requirement", id: calendar.req, value: { text: revised, reason: null } });
  await calendar.change("acceptRequirement", { id: calendar.req });
  await calendar.download("ZIP", 422);
  await calendar.change("approveTasks", {}, 422);
  await calendar.change("approveArchitecture", { useDraft: false });
  await calendar.download("ZIP", 422);
  const task = calendar.tasks[0];
  const correctedCheck = "Verify a moderator can cancel a meeting and a guest cannot.";
  await calendar.change("draft", { kind: "task", id: task.id, value: { ...task.draft, checks: [correctedCheck] } });
  const confirmed = await calendar.change("approveTasks", {});
  expect(confirmed.tasks[0]).toMatchObject({ id: task.id, status: "done", approved: { checks: [correctedCheck] } });
  const calendarFiles = await calendar.roundTrip();
  expect(Buffer.from(calendarFiles["TASKS.md"]).toString()).toContain(correctedCheck);
  expect(Buffer.from(originalFiles["TASKS.md"]).toString()).not.toContain(correctedCheck);
  console.log("Study planner, habit tracker, recipe organizer and club calendar fixtures passed");
}
