import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";

for (const width of [320, 390, 768, 1440]) {
  test(`readable layout and project evidence at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Baixar CV", exact: true }).first(),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const cards = page.locator("#projects article");
    await expect(cards).toHaveCount(5);
    for (const card of await cards.all()) {
      await expect(card.getByRole("list", { name: "Destaques" })).toBeVisible();
      await expect(card.getByRole("link")).toHaveAttribute(
        "href",
        /^(https:\/\/|\/projetos\/)/,
      );
    }
    expect(
      await page
        .locator("#projects")
        .evaluate((e) => e.getBoundingClientRect().top + window.scrollY),
    ).toBeLessThan(width < 768 ? 4500 : 3900);
    await page.screenshot({ path: `test-results/hero-${width}.png` });
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
  });
}

test("closed mobile menu excludes its links from keyboard focus and Escape closes it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const language = page.getByRole("button", { name: "Switch to English" });
  await language.focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-theme-toggle]").first()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Abrir menu" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Ver Projetos", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await expect(
    page.getByRole("link", { name: "Experiência", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Abrir menu" })).toBeFocused();
  await expect(page.locator("#mobile-menu")).toBeHidden();
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page.getByRole("link", { name: "Projetos", exact: true }).click();
  await expect(page.locator("#mobile-menu")).toBeHidden();
});

test("language switch preserves facts, sets document language and translates actions", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#education")).toContainText("Alura");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#education")).toContainText("Alura");
  await expect(page.locator("#education")).not.toContainText("Coursera");
  await expect(page.locator("#writing")).toContainText("Read article");
  await page.getByRole("button", { name: "Mudar para português" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(page.locator("#writing")).toContainText("Ler artigo");
});

test("case studies and CV are available", async ({ page, request }) => {
  for (const slug of ["qa-dashboard", "claude-skills", "second-brain", "acorde"]) {
    const response = await page.goto(`/projetos/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(report.violations).toEqual([]);
  }
  const cv = await request.get("/cv-vinicios-ferreira.pdf");
  expect(cv.status()).toBe(200);
  expect(cv.headers()["content-type"]).toContain("application/pdf");
});

test("accessible content on desktop and mobile, including expanded experiences", async ({
  page,
}) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    // o primeiro cargo já vem aberto
    await expect(page.locator("#experiencia-detalhe-0")).toBeVisible();
    // o hero entra com fade escalonado: o axe mede o contraste no meio da
    // animação (opacidade parcial) e acusa falso positivo. Espera só as
    // animações finitas; as infinitas (marquee, brilho) nunca terminam.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime as number))
          .map((a) => a.finished.catch(() => undefined)),
      ),
    );
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(report.violations).toEqual([]);
  }
});

test("reduced motion and no JavaScript keep project content readable", async ({
  browser,
}) => {
  for (const options of [
    { reducedMotion: "reduce" as const },
    { javaScriptEnabled: false },
  ]) {
    const context = await browser.newContext({
      ...options,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3108/");
    await expect(
      page.getByRole("heading", { name: "QualityDash", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ver código no GitHub" }),
    ).toBeVisible();
    await page.screenshot({
      path: `test-results/${"javaScriptEnabled" in options ? "no-js" : "reduced-motion"}.png`,
      fullPage: true,
    });
    await context.close();
  }
});

for (const width of [1024, 1440]) {
  test(`original moon rotation continues through About at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const surface = page.locator("[data-scroll-moon] [data-moon-surface]");
    const texture = page.locator("[data-scroll-moon] [data-moon-texture]");
    await expect
      .poll(() =>
        page
          .locator("[data-moon-entrance]")
          .evaluate((e) => Number(getComputedStyle(e).opacity)),
      )
      .toBeGreaterThan(0.98);
    expect((await surface.boundingBox())!.width).toBeGreaterThan(500);
    const range = await page.locator("#hero").evaluate((e) => {
      const story = e.parentElement!.parentElement!;
      return {
        hero: (e as HTMLElement).offsetHeight,
        travel: (story as HTMLElement).offsetHeight - window.innerHeight,
      };
    });
    expect(range.travel).toBeGreaterThan(range.hero);
    const rotation = () =>
      texture.evaluate((e) =>
        parseFloat(getComputedStyle(e).backgroundPositionX),
      );
    const firstStop = range.hero + (range.travel - range.hero) * 0.2;
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      firstStop,
    );
    await expect
      .poll(rotation)
      .toBeCloseTo((-140 * firstStop) / range.travel, 0);
    const firstRotation = await rotation();
    expect((await surface.boundingBox())!.width).toBeCloseTo(291.2, 0);
    const text = await page.locator("[data-bio-col] p").boundingBox();
    const sphere = await surface.boundingBox();
    expect(sphere!.y).toBeGreaterThan(text!.y + text!.height);
    await page.screenshot({
      path: `test-results/original-moon-about-${width}.png`,
    });
    const secondStop = range.hero + (range.travel - range.hero) * 0.8;
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      secondStop,
    );
    await expect.poll(rotation).toBeLessThan(firstRotation - 3);
    await expect
      .poll(rotation)
      .toBeCloseTo((-140 * secondStop) / range.travel, 0);
    await page.screenshot({
      path: `test-results/original-moon-rotated-${width}.png`,
    });
    const end = await page
      .locator("#about")
      .evaluate((e) => e.getBoundingClientRect().bottom + window.scrollY);
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      end,
    );
    await expect
      .poll(async () => {
        const box = await surface.boundingBox();
        return box!.y + box!.height;
      })
      .toBeLessThanOrEqual(0);
  });
}

test("original moon respects reduced motion and meteor pause is preserved", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("[data-motion-running]")).toHaveAttribute(
    "data-motion-running",
    "true",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".meteor").first()).toBeHidden();
  await expect
    .poll(() =>
      page
        .locator("[data-scroll-moon] [data-moon-texture]")
        .evaluate((e) => getComputedStyle(e).backgroundPositionX),
    )
    .toBe("0%");
  await page.evaluate(() => window.scrollTo({ top: 800, behavior: "instant" }));
  await expect
    .poll(() =>
      page
        .locator("[data-scroll-moon] [data-moon-texture]")
        .evaluate((e) => getComputedStyle(e).backgroundPositionX),
    )
    .toBe("0%");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect
    .poll(() =>
      page
        .locator("[data-scroll-moon] [data-moon-texture]")
        .evaluate((e) => parseFloat(getComputedStyle(e).backgroundPositionX)),
    )
    .toBeLessThan(-1);
  await page.evaluate(() =>
    window.scrollTo({ top: 3000, behavior: "instant" }),
  );
  await expect(page.locator("[data-motion-running]")).toHaveAttribute(
    "data-motion-running",
    "false",
  );
});

test("moon grows into the black principle band, then stays still and leaves with it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const band = page.locator("#principio");
  const top = await band.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
  const pin = await band.evaluate((e) => (e as HTMLElement).offsetHeight - window.innerHeight);
  const travelling = page.locator("[data-moon-finale] > div");
  const still = page.locator("[data-moon-slot]");
  const opacity = (l: typeof still) => l.evaluate((e) => Number(getComputedStyle(e).opacity));
  // a caminho: a lua viajante aparece e o Sobre se apaga
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - 300);
  await expect.poll(() => opacity(travelling)).toBeGreaterThan(0.9);
  await expect.poll(() => opacity(still)).toBeLessThan(0.1);
  // na faixa: a lua estática assume, cabeçalho escuro, frase visível
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + pin * 0.5);
  await expect.poll(() => opacity(still)).toBeGreaterThan(0.9);
  await expect.poll(() => opacity(travelling)).toBeLessThan(0.1);
  await expect(page.locator("html")).toHaveAttribute("data-lua-dark", "");
  await expect(page.getByText("Qualidade não nasce nos testes.", { exact: true })).toBeVisible();
  const before = await still.boundingBox();
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + pin * 0.8);
  // estática: não muda de tamanho nem de lugar enquanto a frase está fixa
  expect(await still.boundingBox()).toEqual(before);
  // depois: a faixa sai com a lua e o cabeçalho volta ao claro
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + pin + 900);
  await expect(page.locator("html")).not.toHaveAttribute("data-lua-dark", "");
  // de volta ao Sobre: tudo desfeito
  await page.evaluate(() => {
    const about = document.getElementById("about")!;
    window.scrollTo({ top: about.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
  });
  await expect.poll(() => opacity(still)).toBeLessThan(0.1);
  await page.screenshot({ path: "test-results/principle-band-return.png" });
});

// ── Tema claro/escuro ──
const theme = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.dataset.theme);
const bodyBg = (page: import("@playwright/test").Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test("theme follows the system and the switch overrides it, persisting across reloads", async ({
  browser,
}) => {
  const dark = await browser.newContext({ colorScheme: "dark" });
  const page = await dark.newPage();
  await page.goto("http://127.0.0.1:3108/");
  expect(await theme(page)).toBe("dark");
  expect(await bodyBg(page)).toBe("rgb(7, 7, 7)");

  const toggle = page.locator("[data-theme-toggle]").first();
  await expect(toggle).toHaveAccessibleName(/claro/i);
  await toggle.click();
  expect(await theme(page)).toBe("light");
  expect(await bodyBg(page)).toBe("rgb(255, 255, 255)");
  await expect(toggle).toHaveAccessibleName(/escuro/i);

  // a escolha manual vence o sistema, mesmo recarregando
  await page.reload();
  expect(await theme(page)).toBe("light");
  await dark.close();

  const light = await browser.newContext({ colorScheme: "light" });
  const other = await light.newPage();
  await other.goto("http://127.0.0.1:3108/");
  expect(await theme(other)).toBe("light");
  await other.locator("[data-theme-toggle]").first().click();
  expect(await theme(other)).toBe("dark");
  await other.reload();
  expect(await theme(other)).toBe("dark");
  await light.close();
});

test("theme still follows the system when storage is blocked", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  await context.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3108/");
  expect(await theme(page)).toBe("dark");
  // o switch continua funcionando nesta visita, só não persiste
  await page.locator("[data-theme-toggle]").first().click();
  expect(await theme(page)).toBe("light");
  await context.close();
});

test("dark theme is accessible and has no horizontal overflow", async ({ browser }) => {
  // dois tamanhos com axe completo: ~20 s e, com a máquina carregada, perto do limite padrão de 30 s
  test.setTimeout(60_000);
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      colorScheme: "dark",
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3108/");
    expect(await theme(page)).toBe("dark");
    await expect(page.locator("#experiencia-detalhe-0")).toBeVisible();
    // o hero entra com fade: espera as animações finitas antes de medir contraste
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime as number))
          .map((a) => a.finished.catch(() => undefined)),
      ),
    );
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(report.violations).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `test-results/dark-hero-${width}.png` });
    await context.close();
  }
});

test("moon handoff at About is seamless under a fast guided scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForTimeout(4000); // entrada da lua
  const r = await page.evaluate(async () => {
    const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));
    const center = (el: Element | null) => {
      const b = el?.getBoundingClientRect();
      return b ? b.top + b.height / 2 : null;
    };
    const scrollMoon = document.querySelector("[data-scroll-moon]") as HTMLElement;
    const surface = scrollMoon.querySelector("[data-moon-surface]");
    const finale = document.querySelector("[data-moon-finale] > div");
    const rec: { y: number; a: number | null; b: number | null; hidden: boolean }[] = [];
    let on = true;
    const loop = () => {
      rec.push({
        y: window.scrollY,
        a: center(surface),
        b: center(finale),
        hidden: getComputedStyle(scrollMoon).visibility === "hidden",
      });
      if (on) requestAnimationFrame(loop);
    };
    window.scrollTo({ top: 0, behavior: "instant" });
    await sleep(500);
    requestAnimationFrame(loop);
    for (let i = 0; i < 15; i++) {
      window.dispatchEvent(new WheelEvent("wheel", { deltaY: 60, cancelable: true }));
      await sleep(60);
    }
    await sleep(2500);
    on = false;
    const i = rec.findIndex((x) => x.hidden);
    // O defeito era a lua da viagem continuar andando depois de a página
    // parar (presa à mola, atrasada em relação ao scroll real). Mede isso:
    // a partir de 3 quadros depois que o scroll estabilizou, a lua já tem de
    // estar no lugar final. (Comparar com o scroll no meio do deslize não
    // serve: a transformação sempre anda um quadro atrás do scrollY lido.)
    const n = rec.length - 1;
    let s = n;
    while (s > 0 && Math.abs(rec[s - 1].y - rec[n].y) < 0.5) s--;
    const settle = Math.abs((rec[Math.min(s + 3, n)].b ?? 0) - (rec[n].b ?? 0));
    return {
      handoff: i,
      gap: Math.abs((rec[i].a ?? 0) - (rec[i].b ?? 0)),
      settle,
      finalY: rec[n].y,
    };
  });
  expect(r.handoff).toBeGreaterThan(0);
  expect(r.finalY).toBeGreaterThan(900); // chegou à parada do Sobre
  // Guarda principal: depois de a página parar, a lua já está no lugar.
  expect.soft(r.settle, "a lua continuou andando depois de a página parar").toBeLessThanOrEqual(3);
  // As duas luas coincidem na troca. Folga de 16px: o passo por quadro nesse
  // ponto cresce com a carga da máquina (a lua da viagem anda um quadro atrás).
  expect.soft(r.gap, "lacuna entre as duas luas na troca").toBeLessThanOrEqual(16);
});

test("nav link and #about URL land on the About stop with the moon clear of the text", async ({ page }) => {
  for (const [w, h] of [[1440, 900], [1893, 908]] as const) {
    await page.setViewportSize({ width: w, height: h });
    for (const how of ["click", "url"] as const) {
      if (how === "click") {
        await page.goto("/");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await page.waitForTimeout(1500);
        await page.getByRole("navigation").getByRole("link", { name: /^(Sobre|About)$/ }).first().click();
      } else {
        await page.goto("about:blank"); // evita navegação só de hash na mesma página
        await page.goto("/#about");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
      await page.waitForTimeout(2500);
      const r = await page.evaluate(() => {
        const bio = document.querySelector("#about [data-bio-col] p")!.getBoundingClientRect();
        const moon = document.querySelector("[data-scroll-moon] [data-moon-surface]")!.getBoundingClientRect();
        const overlap = !(moon.top >= bio.bottom - 1 || moon.bottom <= bio.top || moon.left >= bio.right || moon.right <= bio.left);
        return { overlap, bioBottom: bio.bottom, moonTop: moon.top, y: window.scrollY };
      });
      expect(r.y, `${how} ${w}: não rolou`).toBeGreaterThan(300);
      expect(r.overlap, `${how} ${w}: lua sobre o texto (${JSON.stringify(r)})`).toBe(false);
    }
  }
});

test("hero shows the Earth top-right from md up, in both themes, and hides it on phones", async ({ browser }) => {
  for (const scheme of ["light", "dark"] as const) {
    const wide = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
    const page = await wide.newPage();
    await page.goto("http://127.0.0.1:3108/");
    const earth = page.locator('img[src*="earth-right"]');
    await expect(earth).toBeVisible();
    await expect.poll(() => earth.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    // a lua de cima foi substituída: nenhuma imagem dela sobra na página
    await expect(page.locator('img[src*="moon-right"]')).toHaveCount(0);
    await wide.close();
  }
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mobile = await phone.newPage();
  await mobile.goto("http://127.0.0.1:3108/");
  await expect(mobile.locator('img[src*="earth-right"]')).toBeHidden();
  expect(await mobile.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await phone.close();
});

test("skills are split by how each one is used, in both languages", async ({ page }) => {
  const groups = async (labels: string[]) => {
    const out: Record<string, string[]> = {};
    for (const label of labels) {
      const col = page.locator("#skills p", { hasText: new RegExp(`^${label}$`, "i") }).locator("xpath=..");
      await expect(col).toBeVisible();
      out[label] = (await col.locator("span").allTextContents()).map((x) => x.trim());
    }
    return out;
  };
  await page.goto("/");
  const pt = await groups(["No trabalho", "Em projetos próprios", "Em estudo", "Metodologias"]);
  expect(pt["No trabalho"]).toEqual(expect.arrayContaining(["Cypress", "TypeScript", "Postman", "SQL", "Python", "Docker", "Figma"]));
  expect(pt["Em projetos próprios"]).toEqual(expect.arrayContaining(["Playwright", "pytest", "k6", "Python", "Next.js"]));
  expect(pt["Em estudo"]).toEqual(["Appium"]);
  expect(pt["Metodologias"]).toContain("ITIL 4");
  // nenhuma skill aparece em dois grupos, salvo Python (usado no trabalho e em projetos próprios)
  const all = [...pt["No trabalho"], ...pt["Em projetos próprios"], ...pt["Em estudo"]];
  const repeated = all.filter((x, i) => all.indexOf(x) !== i);
  expect(repeated).toEqual(["Python"]);

  await page.getByRole("button", { name: "Switch to English" }).click();
  const en = await groups(["At work", "In my own projects", "Learning", "Methodologies"]);
  expect(en["Learning"]).toEqual(["Appium"]);
  // as duas versões listam as mesmas ferramentas
  expect(en["At work"]).toEqual(pt["No trabalho"]);
  expect(en["In my own projects"]).toEqual(pt["Em projetos próprios"]);
});

test("share image is a light 1200x630 JPEG and the page points to it", async ({ page, request }) => {
  await page.goto("/");
  const ogUrl = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(ogUrl).toMatch(/\/opengraph-image\?[0-9a-f]+$/); // com hash: renova o cache dos apps
  await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute("content", "image/jpeg");
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", ogUrl!);

  const res = await request.get(new URL(ogUrl!).pathname + new URL(ogUrl!).search);
  expect(res.ok()).toBe(true);
  expect(res.headers()["content-type"]).toContain("image/jpeg");
  const body = await res.body();
  // o WhatsApp só mostra a prévia de forma confiável abaixo de ~300 KB
  expect(body.length).toBeLessThan(300_000);
  const meta = await sharp(body).metadata();
  expect([meta.width, meta.height]).toEqual([1200, 630]);
});

test("experience text is consistent with skills, certifications and the resume tone", async ({ page }) => {
  await page.goto("/");
  const text = (await page.locator("#experience").textContent()) ?? "";
  // Appium está em "Em estudo": a experiência não pode afirmar uso
  expect(text).not.toMatch(/Appium/);
  // CTFL ainda não é certificação dele (prova prevista para 2027)
  expect(text).not.toMatch(/CTFL/);
  expect(text).toMatch(/alinhada ao ISTQB/);
  // autoria: contribui com a suíte E2E, não a construiu sozinho
  expect(text).toMatch(/Contribuo com a automação E2E/);
  // empregos sobrepostos: meio período explícito
  expect(text).toMatch(/Jun 2022 – Ago 2025 · meio período/);
});

test("film grain covers the whole site without blocking clicks, in both themes, and stays out of print", async ({ browser }) => {
  for (const scheme of ["light", "dark"] as const) {
    const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("http://127.0.0.1:3108/");
    const grain = page.locator(".film-grain");
    await expect(grain).toHaveCount(1);
    const css = await grain.evaluate((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { position: s.position, events: s.pointerEvents, z: Number(s.zIndex), opacity: Number(s.opacity), image: s.backgroundImage, w: r.width, h: r.height };
    });
    expect(css.position).toBe("fixed");
    expect(css.events).toBe("none"); // não intercepta clique, seleção nem foco
    expect(css.z).toBeGreaterThan(50); // acima do cabeçalho fixo (z-50)
    expect(css.opacity).toBeGreaterThan(0.15); // sutil, mas perceptível
    expect(css.opacity).toBeLessThan(0.6); // e que não atrapalha a leitura (em 1:1, 0,85 já competia com o texto)
    expect(css.image).toContain("/textures/grain.png");
    expect([css.w, css.h]).toEqual([1440, 900]);
    // o clique atravessa: no centro do botão do Hero, o elemento no topo é o link, não o granulado
    const top = await page.evaluate(() => {
      const a = document.querySelector('#hero a[href="#projects"]') as HTMLElement;
      const r = a.getBoundingClientRect();
      const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { isLink: !!el?.closest('a[href="#projects"]'), isGrain: !!el?.closest(".film-grain") };
    });
    expect(top).toEqual({ isLink: true, isGrain: false });
    await page.emulateMedia({ media: "print" });
    await expect(grain).toBeHidden();
    await ctx.close();
  }
  const res = await (await browser.newContext()).request.get("http://127.0.0.1:3108/textures/grain.png");
  expect(res.ok()).toBe(true);
  expect((await res.body()).length).toBeLessThan(60_000); // textura leve
});

test("contact section: availability, actions, social chips and portrait card, in both languages", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#contact");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("// CONTATO");
  await expect(section.getByText("Disponível para colaborações")).toBeVisible();
  await expect(section.getByText("Tem um desafio de QA, automação de testes")).toBeVisible();

  const email = section.getByRole("link", { name: "Enviar E-mail", exact: true });
  await expect(email).toHaveAttribute("href", /^mailto:/);
  const cv = section.getByRole("link", { name: "Baixar CV", exact: true });
  await expect(cv).toHaveAttribute("href", "/cv-vinicios-ferreira.pdf");
  await expect(cv).toHaveAttribute("download", /.+/);

  for (const [name, host] of [["GitHub", "github.com"], ["LinkedIn", "linkedin.com"], ["Behance", "behance.net"]] as const) {
    const chip = section.getByRole("link", { name, exact: true });
    await expect(chip).toHaveAttribute("href", new RegExp(host));
    await expect(chip).toHaveAttribute("target", "_blank");
    await expect(chip).toHaveAttribute("rel", /noopener/);
  }
  await expect(section.getByRole("link", { name: "Email", exact: true })).toHaveAttribute("href", /^mailto:/);

  // retrato em cartão, com o selo de cargo por cima
  const portrait = section.getByRole("img", { name: /Retrato em preto e branco/ });
  await expect(portrait).toBeVisible();
  await expect(section.getByText("QA Specialist & Quality Engineer")).toBeVisible();

  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(section.getByText("Open to collaborations")).toBeVisible();
  await expect(section.getByRole("link", { name: "Send Email", exact: true })).toBeVisible();
  await expect(section.getByRole("link", { name: "Download CV", exact: true })).toBeVisible();
});

test("about bio claims only what the timeline supports, in both languages", async ({ page }) => {
  await page.goto("/");
  const bio = page.locator("#about [data-bio-col] p");
  await expect(bio).toContainText("Engenheiro de qualidade vindo de Engenharia de Software e UX");
  await expect(bio).toContainText("Testo permissões, concorrência e fluxos conversacionais com IA");
  // "front-end" saiu: a linha do tempo não mostra cargo de desenvolvimento
  await expect(bio).not.toContainText(/front-end/i);
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(bio).toContainText("Quality engineer coming from Software Engineering and UX");
  await expect(bio).toContainText("I test permissions, concurrency and conversational AI flows");
  await expect(bio).not.toContainText(/front-end/i);
});

test("animated stars: Hero only in dark, faixa always, paused while scrolling, still under reduced motion", async ({ browser }) => {
  const url = "http://127.0.0.1:3108/";
  const layerY = (loc: import("@playwright/test").Locator) =>
    loc.locator(".stars-layer").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);

  const dark = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 900 } });
  const page = await dark.newPage();
  await page.goto(url);
  const hero = page.locator("#hero [data-animated-stars]");
  await expect(hero).toBeVisible();
  await expect(page.locator(".particles-layer")).toBeHidden(); // no escuro o céu animado substitui as partículas
  await expect(hero.locator(".stars-layer")).toHaveCount(3);
  await expect(hero).toHaveAttribute("data-stars-running", "true");
  const y0 = await layerY(hero);
  await page.waitForTimeout(800);
  expect(await layerY(hero)).toBeLessThan(y0); // sobe
  // pausa enquanto a página rola (custo medido na coreografia da lua) e retoma depois
  // lê o atributo dentro do próprio evento de scroll: ele volta a "true" 160 ms depois,
  // e sondar de fora (Playwright tenta em 0, 100, 250 ms...) pode perder a janela
  const during = await page.evaluate(async () => {
    const el = document.querySelector("#hero [data-animated-stars]") as HTMLElement;
    const seen = new Promise<string>((res) =>
      window.addEventListener("scroll", () => res(el.dataset.starsRunning ?? ""), { once: true }),
    );
    window.scrollBy(0, 40);
    return seen;
  });
  expect(during).toBe("false");
  await expect(hero).toHaveAttribute("data-stars-running", "true"); // e retoma depois de parar
  // a faixa "princípio" também tem o céu (e fica pausada enquanto está fora da tela)
  await expect(page.locator("#principio [data-animated-stars] .stars-layer")).toHaveCount(3);
  await dark.close();

  const light = await browser.newContext({ colorScheme: "light", viewport: { width: 1440, height: 900 } });
  const lp = await light.newPage();
  await lp.goto(url);
  await expect(lp.locator("#hero [data-animated-stars]")).toBeHidden(); // claro: estrelas escuras em movimento viram poeira
  await expect(lp.locator(".particles-layer")).toBeVisible();
  await light.close();

  const still = await browser.newContext({ colorScheme: "dark", reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const sp = await still.newPage();
  await sp.goto(url);
  const sh = sp.locator("#hero [data-animated-stars]");
  await expect(sh).toBeVisible();
  await expect(sh).toHaveAttribute("data-stars-running", "false");
  expect(await sh.locator(".stars-layer").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  await still.close();
});
