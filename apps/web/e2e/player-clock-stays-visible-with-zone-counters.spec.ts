import fixture from "@api-fixtures/timed-match-full-hand.fixture";
import { test, expect } from "@e2e/scenario-page";
import { stubCardArtwork } from "@e2e/card-artwork";

for (const pileCounts of ["shown", "hidden"]) {
  test(`keeps both clocks uncovered with zone counters ${pileCounts}`, async ({ scenario, page }) => {
    await stubCardArtwork(page);
    await page.addInitScript((mode) => localStorage.setItem("aegis.pile-counts", mode), pileCounts);
    await page.setViewportSize({ width: 1440, height: 900 });
    await scenario.openFixture(fixture, "normal", "none");
    await expect(page.locator('.game-arena-counters[data-side="you"]')).toHaveCount(pileCounts === "shown" ? 1 : 0);
    const clocks = [page.getByTestId("viewer-match-timer"), page.getByTestId("docked-opponent-match-timer")];
    for (const viewport of [
      { width: 1024, height: 768 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 },
      { width: 1920, height: 1080 },
      { width: 1280, height: 720 },
    ]) {
      await page.setViewportSize(viewport);
      await expect(clocks[0]!).toBeVisible();
      for (const clock of clocks) {
        if (!(await clock.isVisible())) continue;
        await expect
          .poll(
            () =>
              clock.evaluate((element) => {
                const rect = element.getBoundingClientRect();
                const plate = element.closest(".game-player-line, .match-clock-panel")!;
                const points = [
                  [rect.left + 3, rect.top + 3],
                  [rect.right - 3, rect.top + 3],
                  [rect.left + 3, rect.bottom - 3],
                  [rect.right - 3, rect.bottom - 3],
                  [rect.left + rect.width / 2, rect.top + rect.height / 2],
                ];
                return points.filter(([x, y]) => !plate.contains(document.elementFromPoint(x!, y!))).length;
              }),
            { message: `covered clock corners at ${viewport.width}x${viewport.height}` },
          )
          .toBe(0);
      }
    }
    await scenario.healthy();
  });
}
