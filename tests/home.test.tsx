import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../src/app/page";

test("the public landing page links to the workspace and example handoff", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html).toContain("DevBlueprint");
  expect(html).toMatch(/<h1\b/);
  expect(html).toContain('href="/projects"');
  expect(html).toContain('href="/demo/reading-list.zip"');
});
