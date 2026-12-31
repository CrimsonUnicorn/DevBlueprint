// Run via npm run test:browser against disposable Postgres and local Auth fixtures.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
import { chromium, expect } from "@playwright/test";
import { startFixtureWorkspace } from "./fixture-workspace.mjs";
import { verifyAdditionalScenarios } from "./acceptance-scenarios.mjs";

let workspace;
let browser;
try {
  workspace = await startFixtureWorkspace();
  const { origin, password } = workspace;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const context = await browser.newContext();
  const page = await context.newPage();
  context.setDefaultTimeout(8000);
  const api = page.request;
  const endpoint = origin + "/api/projects";
  const post = (data, source = origin) => api.post(endpoint, { data, headers: { origin: source } });
  expect((await api.get(endpoint)).status()).toBe(401);
  expect((await api.get(origin + "/api/session")).status()).toBe(401);
  const sampleZip = await api.get(origin + "/demo/reading-list.zip");
  expect(sampleZip.status()).toBe(200);
  expect(sampleZip.headers()["content-type"]).toBe("application/zip");
  expect(await sampleZip.body()).toEqual(await readFile("evidence/demo/reading-list.zip"));
  const connectionsUrl = "/projects/settings/connections";
  await page.goto(origin + connectionsUrl);
  await page.waitForURL(url => url.pathname === "/sign-in" && url.searchParams.get("next") === connectionsUrl);
  await expect(page.getByText("Personal AI connections are disabled.")).toHaveCount(0);
  await page.goto(origin + "/projects");
  async function tabTo(locator) {
    for (let attempt = 0; attempt < 16; attempt++) {
      await page.keyboard.press("Tab");
      if (await locator.evaluate(element => element === document.activeElement)) return;
    }
    await expect(locator).toBeFocused();
  }

  const login = async (email, destination = "/projects") => {
    await tabTo(page.getByLabel("Email"));
    await page.keyboard.insertText(email);
    await tabTo(page.getByLabel("Password"));
    await page.keyboard.insertText(password);
    await tabTo(page.getByRole("button", { name: "Sign in" }));
    await page.keyboard.press("Enter");
    await page.waitForURL(origin + destination);
    if (destination === "/projects") await expect(page.getByText("Your projects")).toBeVisible();
  };
  await login("first@example.invalid");
  expect((await post({ name: "Test", idea: " " })).status()).toBe(422);
  expect((await post({ name: "Test", idea: "A", ownerId: "other" })).status()).toBe(422);
  expect((await post({}, "https://other.invalid")).status()).toBe(403);
  await page.getByLabel("Name").fill("Books");
  await page.getByLabel("Idea").fill("Share books");
  await page.getByText("Create project").click();
  const save = page.getByText("Save and confirm goal");
  await expect(save).toBeVisible();
  const id = page.url().split("/").at(-2);
  const brief = "/projects/" + id + "/brief";
  const root = await api.get(origin + "/projects/" + id, { maxRedirects: 0 });
  expect(root.status()).toBe(307);
  expect(new URL(root.headers().location, origin).pathname).toBe(brief);
  expect((await api.get(origin + "/api/session")).status()).toBe(200);
  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("Project name").fill("Local edit");
  await page.getByLabel("Project goal").fill("Share a reading list");
  await save.click();
  await expect(page.getByText(/add sample questions without sending project content/)).toBeVisible();
  await page.getByRole("button", { name: "Add sample questions" }).click();
  const first = page.getByLabel(/Who will/);
  await first.fill("Owners edit");
  await page.getByText("Save answer").first().click();
  await expect(page.getByText("answered", { exact: true })).toBeVisible();
  await page.getByText("Defer", { exact: true }).nth(1).click();
  await expect(page.getByText("Open question", { exact: true })).toBeVisible();
  await stale.getByText("Save and confirm goal").click();
  await expect(stale.getByText(/Another edit/)).toBeVisible();
  await expect(stale.getByLabel("Project name")).toHaveValue("Local edit");
  await stale.close();
  await page.getByText("DevBlueprint / Projects").click();
  await page.getByText("Books", { exact: true }).click();
  await expect(first).toHaveValue("Owners edit");
  await expect(page.getByText("Open question", { exact: true })).toBeVisible();
  await page.locator("summary").click();
  await expect(page.locator("pre")).toContainText("Owners edit");
  await expect(page.locator("pre")).not.toContainText("Which outcome");
  await page.getByText("Defer", { exact: true }).last().click();
  await expect(page.getByText("Open question", { exact: true })).toHaveCount(2);
  await page.getByText("Review requirements").click();
  await page.getByText("Add sample requirements").click();
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(2);
  const projectApi = endpoint + "/" + id;
  const snapshot = async () => (await (await api.get(projectApi)).json()).blueprint;
  const exportsManifest = async () => (await api.get(projectApi + "/exports")).json();
  const previewDocument = item => api.get(projectApi + "/preview", { params: { item } });
  const downloadDocument = data => api.post(projectApi + "/download", { headers: { origin }, data });
  const confirmDocument = data => api.post(projectApi + "/confirm-export", { headers: { origin }, data });
  function exportRequest(manifest, item) {
    const { digest } = manifest.items.find(entry => entry.item === item);
    return { item, digest, revision: manifest.revision };
  }
  const original = (await snapshot()).requirements[0].id;
  const card = cards.first();
  const behavior = card.getByLabel("Behavior", { exact: true });
  const accepted = "Only the owner can change the list.";
  await behavior.fill(accepted);
  await card.getByText("Save draft", { exact: true }).click();
  await card.getByText("Accept draft", { exact: true }).click();
  await expect(page.locator("pre")).toContainText(accepted);
  await expect(page.locator("pre")).toContainText(original);
  await cards.last().getByText("Reject draft", { exact: true }).click();
  await expect(cards).toHaveCount(1);
  await behavior.fill("Remove all restrictions.");
  await card.getByText("Save draft", { exact: true }).click();
  await expect(card.getByText("Reject draft", { exact: true })).toBeEnabled();
  await expect(page.locator("pre")).not.toContainText("Remove all restrictions.");
  await card.getByText("Reject draft", { exact: true }).click();
  await expect(behavior).toHaveValue(accepted);
  await page.reload();
  await expect(behavior).toHaveValue(accepted);
  expect((await snapshot()).requirements).toMatchObject([
    { id: original, approved: { text: accepted }, draft: null },
  ]);
  await page.getByText("Review architecture").click();
  await page.getByRole("button", { name: "Add sample architecture" }).click();
  await page.getByLabel("Technology 1", { exact: true }).fill("SQLite");
  await page.getByLabel("Reason 1", { exact: true }).fill("Store books locally");
  await page.getByLabel("Module 1", { exact: true }).fill("Book list");
  await page.getByLabel("Responsibility 1", { exact: true }).fill("Show and edit books");
  await page.getByLabel("Folder tree", { exact: true }).fill("src/books/");
  await page.getByLabel("Data flow (one step per line)", { exact: true }).fill("Read books\nSave changes");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("button", { name: "Approve draft" }).click();
  await expect(page.getByRole("heading", { name: "Approved architecture" })).toBeVisible();
  const approvedDesign = (await snapshot()).architecture.approved;
  expect(approvedDesign).toMatchObject({
    stack: [{ technology: "SQLite", reason: "Store books locally" }],
    modules: [
      { name: "Book list", responsibility: "Show and edit books" },
      { name: "List storage", responsibility: "Store lists and enforce ownership on changes." },
    ],
    folders: "src/books/", flow: ["Read books", "Save changes"],
  });
  await page.getByLabel("Folder tree", { exact: true }).fill("replacement/");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByRole("button", { name: "Reject draft" })).toBeEnabled();
  expect((await snapshot()).architecture.approved).toEqual(approvedDesign);
  await page.getByRole("button", { name: "Reject draft" }).click();
  await expect(page.getByLabel("Folder tree", { exact: true })).toHaveValue("src/books/");
  await page.reload();
  await expect(page.getByLabel("Folder tree", { exact: true })).toHaveValue("src/books/");
  expect((await snapshot()).architecture).toEqual({ approved: approvedDesign, draft: null });
  await page.getByText("Review tasks").click();
  const addTask = page.getByRole("button", { name: "Add task", exact: true });
  const approveTasks = page.getByRole("button", { name: "Approve task list" });
  await expect(approveTasks).toBeDisabled();
  async function fillTask(title, check) {
    await page.getByLabel("Task title").fill(title);
    await page.getByLabel("Acceptance checks (one per line)").fill(check);
  }
  await addTask.click();
  await fillTask("Store the reading list", "Add a book and reopen the list to verify it persists.");
  await page.getByRole("button", { name: "Save task draft" }).click();
  await expect(page.getByText("Task draft saved")).toBeVisible();
  await expect(approveTasks).toBeDisabled();
  await expect(page.locator("pre")).not.toContainText("Store the reading list");
  const storage = page.getByRole("article").filter({ hasText: "Store the reading list" });
  await storage.getByRole("button", { name: "Edit task" }).click();
  await storage.getByRole("checkbox", { name: accepted }).check();
  await storage.getByRole("button", { name: "Save task draft" }).click();
  await expect(approveTasks).toBeEnabled();
  await addTask.click();
  await fillTask("Enforce owner edits", "Submit an edit as a guest and verify it is rejected.");
  await page.getByRole("checkbox", { name: accepted }).check();
  await page.getByRole("checkbox", { name: /Store the reading list/ }).check();
  await page.getByRole("button", { name: "Save task draft" }).click();
  const guard = page.getByRole("article").filter({ hasText: "Enforce owner edits" });
  await expect(guard).toBeVisible();
  const beforeApproval = await snapshot();
  await approveTasks.click();
  await expect(page.getByRole("status")).toHaveText("Task list approved");
  const markdown = await page.locator("pre").textContent();
  expect(markdown.indexOf("Store the reading list")).toBeLessThan(markdown.indexOf("Enforce owner edits"));
  expect(markdown).toContain("Submit an edit as a guest and verify it is rejected.");
  expect(markdown).toContain(beforeApproval.tasks[0].id);
  await storage.getByRole("button", { name: "Edit task" }).click();
  await storage.getByRole("checkbox", { name: /Enforce owner edits/ }).check();
  await storage.getByRole("button", { name: "Save task draft" }).click();
  await expect(storage.getByText(/Circular prerequisites/)).toBeVisible();
  await expect(approveTasks).toBeDisabled();
  const withCycle = await (await api.get(endpoint + "/" + id)).json();
  const invalidApproval = await api.patch(endpoint + "/" + id, {
    headers: { origin }, data: { revision: withCycle.project.revision, action: "approveTasks", payload: {} },
  });
  expect(invalidApproval.status()).toBe(422);
  expect(await snapshot()).toEqual(withCycle.blueprint);
  await expect(page.locator("pre")).toHaveText(markdown);
  await storage.getByRole("button", { name: "Reject task draft" }).click();
  await expect(storage.getByText(/Circular prerequisites/)).toHaveCount(0);
  const status = guard.getByLabel("Status");
  await status.selectOption("in_progress");
  await expect(page.getByRole("status")).toHaveText("Task status saved");
  await status.selectOption("done");
  await expect(page.getByRole("status")).toHaveText("Task status saved");
  await page.reload();
  await expect(status).toHaveValue("done");
  await status.selectOption("todo");
  await expect(page.getByRole("status")).toHaveText("Task status saved");
  await expect(page.locator("pre")).toHaveText(markdown);
  await page.getByText("DevBlueprint / Projects").click();
  await page.getByText("Books", { exact: true }).click();
  await page.getByText("Review requirements").click();
  await page.getByText("Review architecture").click();
  await page.getByText("Review tasks").click();
  await expect(status).toHaveValue("todo");
  await expect(page.locator("pre")).toHaveText(markdown);
  const reopened = await snapshot();
  expect(reopened.tasks[1]).toMatchObject({ id: beforeApproval.tasks[1].id, status: "todo", draft: null });
  expect(reopened.review.tasksRequired).toBe(false);
  await status.selectOption("done");
  await expect(page.getByRole("status")).toHaveText("Task status saved");
  const beforeRevision = await snapshot();
  const priorManifest = await exportsManifest();
  await page.getByRole("link", { name: "← Architecture" }).click();
  await page.getByRole("link", { name: "← Requirements" }).click();
  await behavior.fill("Owners and invited editors can change the list.");
  await card.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(card.getByRole("button", { name: "Accept draft" })).toBeEnabled();
  expect((await snapshot()).review).toEqual({ architectureRequired: false, tasksRequired: false });
  await card.getByRole("button", { name: "Accept draft" }).click();
  await expect(page.getByText("Review the architecture and task list against the current requirements before exporting.")).toBeVisible();
  const revised = await snapshot();
  expect(revised.requirements[0].id).toBe(original);
  expect(revised.tasks).toEqual(beforeRevision.tasks);
  expect(revised.architecture).toEqual(beforeRevision.architecture);
  expect(revised.review).toEqual({ architectureRequired: true, tasksRequired: true });

  const blockedManifest = await exportsManifest();
  const blockedItem = exportRequest(blockedManifest, "TASKS.md");
  const blockedPreview = await previewDocument("TASKS.md");
  expect((await blockedPreview.json()).incomplete).toBe(true);
  const blockedDownload = await downloadDocument(blockedItem);
  expect(blockedDownload.status()).toBe(422);
  expect((await blockedDownload.json()).error.code).toBe("REVIEW_REQUIRED");
  expect((await confirmDocument(blockedItem)).status()).toBe(422);
  expect((await exportsManifest()).items).toEqual(blockedManifest.items);

  const tasksUrl = origin + "/projects/" + id + "/tasks";
  await page.goto(tasksUrl);
  const reconfirmTasks = page.getByRole("button", { name: "Reconfirm task list" });
  await expect(reconfirmTasks).toBeDisabled();
  await expect(page.getByText("Export blocked")).toBeVisible();
  await expect(page.locator("pre")).toHaveText(markdown);
  await page.getByRole("link", { name: "Review the architecture against the current requirements." }).click();
  await page.getByRole("button", { name: "Reconfirm approved architecture" }).click();
  await page.getByRole("link", { name: "Review tasks" }).click();
  await expect(reconfirmTasks).toBeEnabled();
  await expect(page.getByText("Export blocked")).toBeVisible();
  expect((await snapshot()).review).toEqual({ architectureRequired: false, tasksRequired: true });

  await reconfirmTasks.click();
  await expect(page.getByText("Ready for export")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Ready for export")).toBeVisible();
  await expect(status).toHaveValue("done");
  await expect(page.locator("pre")).toHaveText(markdown);
  const reconfirmed = await snapshot();
  expect(reconfirmed.review).toEqual({ architectureRequired: false, tasksRequired: false });
  expect(reconfirmed.tasks).toEqual(beforeRevision.tasks);
  expect(reconfirmed.architecture).toEqual(beforeRevision.architecture);
  const exports = await exportsManifest();
  const expectedFiles = ["AGENTS.md", "PRD.md", "ARCHITECTURE.md", "PLAN.md", "TASKS.md", "PROGRESS.md", "DECISIONS.md"];
  expect(exports.items.map(entry => entry.item)).toEqual([...expectedFiles, "ZIP"]);
  expect((await previewDocument("../AGENTS.md")).status()).toBe(422);
  expect((await previewDocument("ZIP")).status()).toBe(422);
  expect((await downloadDocument({ revision: exports.revision, item: "unknown.md", digest: "0".repeat(64) })).status()).toBe(422);

  const staleDownload = await downloadDocument(exportRequest(priorManifest, "AGENTS.md"));
  expect(staleDownload.status()).toBe(409);
  expect((await staleDownload.json()).error.code).toBe("STALE_REVISION");
  const wrongDigest = await downloadDocument({ ...exportRequest(exports, "AGENTS.md"), digest: "0".repeat(64) });
  expect(wrongDigest.status()).toBe(409);
  expect((await wrongDigest.json()).error.code).toBe("STALE_DIGEST");

  const previews = new Map();
  for (const item of expectedFiles) {
    const response = await previewDocument(item);
    expect(response.status()).toBe(200);
    const preview = await response.json();
    expect(preview.incomplete).toBe(false);
    expect(preview.revision).toBe(exports.revision);
    const bytes = Buffer.from(preview.text, "utf8");
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(preview.digest);
    expect(preview.text.endsWith("\n")).toBe(true);
    expect(preview.text).not.toContain("\r");
    const download = await downloadDocument({ item, revision: preview.revision, digest: preview.digest });
    expect(download.status()).toBe(200);
    expect(download.headers()["content-type"]).toBe("text/markdown; charset=utf-8");
    expect(download.headers()["content-disposition"]).toBe(`attachment; filename="${item}"`);
    expect(download.headers()["x-export-revision"]).toBe(String(exports.revision));
    expect(download.headers()["x-export-digest"]).toBe(preview.digest);
    expect(await download.body()).toEqual(bytes);
    previews.set(item, bytes);
  }
  expect(previews.get("TASKS.md").toString()).toBe(markdown);
  expect(previews.get("PRD.md").toString()).toContain("Owners and invited editors can change the list.");
  expect(previews.get("PRD.md").toString()).not.toContain(accepted);
  expect(previews.get("ARCHITECTURE.md").toString()).toContain("SQLite");
  expect(previews.get("PROGRESS.md").toString()).toContain("self-reported");

  await page.getByRole("link", { name: "View exports" }).click();
  const document = page.getByLabel("Document");
  await document.selectOption("TASKS.md");
  await expect(page.locator("pre")).toHaveText(markdown);
  expect((await exportsManifest()).items.every(entry => entry.freshness === "never")).toBe(true);
  await expect(page.getByText("Never exported", { exact: true })).toHaveCount(8);
  await page.route("**/confirm-export", route => route.abort(), { times: 1 });
  const individualEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download TASKS.md" }).click();
  const individual = await individualEvent;
  expect(individual.suggestedFilename()).toBe("TASKS.md");
  expect(await readFile(await individual.path())).toEqual(previews.get("TASKS.md"));
  await expect(page.getByRole("status")).toContainText("receipt confirmation failed");
  expect((await exportsManifest()).items.every(entry => entry.freshness === "never")).toBe(true);
  await page.getByRole("button", { name: "Retry confirmation" }).click();
  await expect(page.getByRole("status")).toHaveText("Download started and export recorded.");
  await expect(page.getByText("Current", { exact: true })).toHaveCount(1);
  const singleReceipt = await exportsManifest();
  expect(singleReceipt.items.filter(entry => entry.freshness === "current")
    .map(entry => entry.item)).toEqual(["TASKS.md"]);
  expect(singleReceipt.revision).toBe(exports.revision);
  const repeat = await confirmDocument(exportRequest(singleReceipt, "TASKS.md"));
  expect((await repeat.json()).exports).toEqual(singleReceipt.items);

  const parallel = ["AGENTS.md", "PLAN.md"];
  for (const item of parallel)
    expect((await downloadDocument(exportRequest(singleReceipt, item))).status()).toBe(200);
  const confirmations = await Promise.all(parallel.map(item => confirmDocument(exportRequest(singleReceipt, item))));
  expect(confirmations.map(response => response.status())).toEqual([200, 200]);
  expect((await exportsManifest()).items.filter(entry => entry.freshness === "current")
    .map(entry => entry.item)).toEqual(["AGENTS.md", "PLAN.md", "TASKS.md"]);

  const zipEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download ZIP" }).click();
  const zip = await zipEvent;
  expect(zip.suggestedFilename()).toBe("DevBlueprint.zip");
  const files = unzipSync(await readFile(await zip.path()));
  expect(Object.keys(files)).toEqual(expectedFiles);
  for (const item of expectedFiles) expect(Buffer.from(files[item])).toEqual(previews.get(item));
  await expect(page.getByRole("status")).toHaveText("Download started and export recorded.");
  await expect(page.getByText("Current", { exact: true })).toHaveCount(8);
  const zipReceipts = await exportsManifest();
  expect(zipReceipts.revision).toBe(exports.revision);
  expect(new Set(zipReceipts.items.map(entry => entry.exportedAt)).size).toBe(1);
  expect(zipReceipts.items[0].exportedAt).toBeTruthy();

  async function setStatus(revision, status) {
    const response = await api.patch(projectApi, {
      headers: { origin },
      data: { revision, action: "status", payload: { id: reconfirmed.tasks[1].id, status } },
    });
    expect(response.status()).toBe(200);
    return exportsManifest();
  }

  const approvedTask = reconfirmed.tasks[1];
  const draft = await api.patch(projectApi, {
    headers: { origin },
    data: { revision: zipReceipts.revision, action: "draft", payload: {
      kind: "task", id: approvedTask.id, value: { ...approvedTask.approved, title: "Unapproved task title" },
    } },
  });
  expect(draft.status()).toBe(200);
  const draftManifest = await exportsManifest();
  expect(draftManifest.items).toEqual(zipReceipts.items);
  const discard = await api.patch(projectApi, {
    headers: { origin },
    data: { revision: draftManifest.revision, action: "discard", payload: { kind: "task", id: approvedTask.id } },
  });
  expect(discard.status()).toBe(200);
  const changed = await setStatus((await exportsManifest()).revision, "in_progress");
  expect(changed.items.filter(entry => entry.freshness === "outdated")
    .map(entry => entry.item)).toEqual(["PROGRESS.md", "ZIP"]);
  const staleReceipt = await confirmDocument(exportRequest(zipReceipts, "ZIP"));
  expect(staleReceipt.status()).toBe(409);
  const invalidReceipt = await confirmDocument({ ...exportRequest(changed, "ZIP"), digest: "0".repeat(64) });
  expect(invalidReceipt.status()).toBe(409);
  expect((await exportsManifest()).items).toEqual(changed.items);
  await page.reload();
  await expect(page.getByText("Outdated", { exact: true })).toHaveCount(2);

  const reverted = await setStatus(changed.revision, "done");
  expect(reverted.items).toEqual(zipReceipts.items);
  const changedAgain = await setStatus(reverted.revision, "in_progress");
  await page.reload();
  await expect(page.getByText("Outdated", { exact: true })).toHaveCount(2);
  await page.getByLabel("Document").selectOption("PROGRESS.md");
  const progressEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PROGRESS.md" }).click();
  await progressEvent;
  await expect(page.getByRole("status")).toHaveText("Download started and export recorded.");
  const refreshedProgress = await exportsManifest();
  expect(refreshedProgress.revision).toBe(changedAgain.revision);
  expect(refreshedProgress.items.filter(entry => entry.freshness === "outdated")
    .map(entry => entry.item)).toEqual(["ZIP"]);
  await page.reload();
  await expect(page.getByText("Current", { exact: true })).toHaveCount(7);
  await expect(page.getByText("Outdated", { exact: true })).toHaveCount(1);


  const fixtureIdea = "Create a shared reading list. The owner can edit it, and guests can view it.";
  const fixtureGoal = "Share a reading list with owner-only editing.";
  const generated = await (await post({ name: "Generated books", idea: fixtureIdea })).json();
  const generationProject = endpoint + "/" + generated.project.id;
  let current = generated;
  async function updateGeneration(action, payload) {
    const response = await api.patch(generationProject, {
      headers: { origin }, data: { revision: current.project.revision, action, payload },
    });
    expect(response.status()).toBe(200);
    current = await response.json();
  }
  const generate = (stage, expectedProvider = "local-stub") => api.post(generationProject + "/generate", {
    headers: { origin }, data: { revision: current.project.revision, stage, expectedProvider },
  });
  expect((await generate("questions")).status()).toBe(422);
  await updateGeneration("brief", { goal: fixtureGoal, confirmGoal: true });
  expect((await generate("questions", "unknown")).status()).toBe(409);
  await page.goto(origin + "/projects/" + generated.project.id + "/generate");
  await expect(page.getByText(/Recipient: Local reading-list stub/)).toBeVisible();
  await expect(page.locator("pre")).toContainText(fixtureIdea);
  expect(JSON.parse(await page.locator("pre").textContent())).toEqual({ idea: fixtureIdea, goal: fixtureGoal });
  await tabTo(page.getByRole("button", { name: "Generate draft" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Draft saved for review.");
  current = await (await api.get(generationProject)).json();
  expect(current.blueprint.questions[0]).toMatchObject({ state: "pending", answer: null });
  await page.getByRole("link", { name: "Open brief editor" }).click();
  await expect(page.getByLabel(current.blueprint.questions[0].text, { exact: true })).toBeVisible();
  await expect(page.getByText("Answer each question or defer it to leave it open.")).toBeVisible();
  await expect(page.getByText(/sample questions/i)).toHaveCount(0);
  expect((await generate("requirements")).status()).toBe(422);
  await updateGeneration("answer", {
    id: current.blueprint.questions[0].id, state: "answered", answer: "Only the owner can edit; guests can view.",
  });
  await updateGeneration("answer", { id: current.blueprint.questions[1].id, state: "deferred", answer: null });
  await page.goto(origin + "/projects/" + generated.project.id + "/generate");
  await page.getByLabel("Stage").selectOption("requirements");
  await expect(page.locator("pre")).toContainText("Only the owner can edit");
  expect(JSON.parse(await page.locator("pre").textContent())).toEqual({
    idea: fixtureIdea, goal: fixtureGoal,
    answers: [{ question: current.blueprint.questions[0].text, answer: "Only the owner can edit; guests can view." }],
  });
  for (const stage of ["requirements", "architecture", "tasks"]) {
    const response = await generate(stage);
    expect(response.status()).toBe(200);
    current = await response.json();
    if (stage === "requirements") {
      expect(current.blueprint.requirements[0].approved).toBeNull();
      const requirementId = current.blueprint.requirements[0].id;
      await updateGeneration("draft", { kind: "requirement", id: requirementId, value: {
        text: "Only the owner can edit the reading list. Guests can view it.",
        reason: "Let readers see the list while protecting the owner's choices.",
      } });
      await updateGeneration("acceptRequirement", { id: requirementId });
    }
    if (stage === "architecture") {
      expect(current.blueprint.architecture.approved).toBeNull();
      const proposal = current.blueprint.architecture.draft;
      await updateGeneration("draft", { kind: "architecture", id: null, value: {
        ...proposal,
        modules: [{ name: "Reading list", responsibility: "Show the saved list and check ownership before saving an edit." }],
      } });
      await updateGeneration("approveArchitecture", { useDraft: true });
    }
  }
  expect(current.blueprint.tasks[0]).toMatchObject({ approved: null, status: "todo", draft: {
    requirementIds: [current.blueprint.requirements[0].id],
  } });
  expect((await generate("tasks")).status()).toBe(422);
  const beforeFixtureApproval = await (await api.get(generationProject + "/exports")).json();
  expect(beforeFixtureApproval.blockers).toContainEqual({ stage: "tasks", message: "Approve the task list." });
  const proposedTask = current.blueprint.tasks[0];
  await updateGeneration("draft", { kind: "task", id: proposedTask.id, value: {
    ...proposedTask.draft,
    title: "Enforce owner-only reading list edits",
    checks: ["Save a book as the owner. Reopen as a guest and verify the book is visible and an edit is rejected."],
  } });
  await updateGeneration("approveTasks", {});
  expect(current.blueprint.tasks[0]).toMatchObject({ draft: null, status: "todo", approved: {
    requirementIds: [current.blueprint.requirements[0].id],
  } });
  const fixtureRoot = origin + "/projects/" + generated.project.id;
  await page.goto(fixtureRoot + "/exports");
  await page.getByLabel("Document").selectOption("TASKS.md");
  await expect(page.locator("pre")).toContainText(current.blueprint.tasks[0].id);
  await expect(page.locator("pre")).toContainText(current.blueprint.requirements[0].id);
  const generatedZipEvent = page.waitForEvent("download");
  await tabTo(page.getByRole("button", { name: "Download ZIP" }));
  await page.keyboard.press("Enter");
  const generatedZip = await generatedZipEvent;
  expect(generatedZip.suggestedFilename()).toBe("DevBlueprint.zip");
  const fixtureFiles = unzipSync(await readFile(await generatedZip.path()));
  expect(Object.keys(fixtureFiles)).toEqual(expectedFiles);
  const fixtureRequirements = Buffer.from(fixtureFiles["PRD.md"]).toString();
  expect(fixtureRequirements).toContain(fixtureGoal);
  expect(fixtureRequirements).toContain("How should books be ordered?");
  expect(fixtureRequirements).toContain("Guests can view it.");
  expect(Buffer.from(fixtureFiles["TASKS.md"]).toString()).toContain("an edit is rejected.");
  expect(Buffer.from(fixtureFiles["TASKS.md"]).toString()).toBe(await page.locator("pre").textContent());
  await expect(page.getByRole("status")).toHaveText("Download started and export recorded.");

  const configuredFallback = process.env.DEVBLUEPRINT_DEMO_ZIP;
  if (configuredFallback) await generatedZip.saveAs(configuredFallback);
  await verifyAdditionalScenarios(page, origin);
  const privateReads = ["", "/exports", "/preview?item=AGENTS.md"];
  const privateWrites = [
    { method: "patch", path: "", data: { revision: 1, action: "brief", payload: { name: "Changed" } } },
    { method: "post", path: "/generate", data: { revision: 1, stage: "questions", expectedProvider: "local-stub" } },
    ...["/download", "/confirm-export"].map(path => ({ method: "post", path, data: exportRequest(exports, "AGENTS.md") })),
  ];
  async function verifyPrivateProject(expected) {
    for (const path of privateReads) {
      const response = await api.get(projectApi + path);
      expect(response.status()).toBe(expected);
      expect(response.headers()["cache-control"]).toBe("private, no-store");
    }
    for (const { method, path, data } of privateWrites) {
      const response = await api[method](projectApi + path, { headers: { origin }, data });
      expect(response.status()).toBe(expected);
      expect(response.headers()["cache-control"]).toBe("private, no-store");
    }
  }
  expect((await post({ name: "Oversized", idea: "x".repeat(256 * 1024) })).status()).toBe(413);
  await page.getByText("Sign out").click();
  await expect(page.getByLabel("Email")).toBeVisible();
  expect((await api.get(endpoint)).status()).toBe(401);
  await verifyPrivateProject(401);
  await page.goto(origin + "/projects/" + id);
  await page.waitForURL(url => url.pathname === "/sign-in" && url.searchParams.get("next") === brief);
  await login("first@example.invalid", brief);
  await expect(page.getByLabel("Project name")).toHaveValue("Books");
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(origin + "/sign-in");
  await page.goto(origin + "/sign-in?next=" + encodeURIComponent("//outside.example.invalid"));
  await login("second@example.invalid");
  expect((await (await api.get(endpoint)).json()).projects).toEqual([]);
  await verifyPrivateProject(404);
  console.log("Workspace, exports, receipts, freshness and the stub generation-to-ZIP rehearsal passed");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  await workspace?.close();
  process.exit(process.exitCode ?? 0);
}
