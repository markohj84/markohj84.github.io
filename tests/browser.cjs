const { chromium } = require("playwright"),
	fs = require("fs"),
	http = require("http"),
	path = require("path"),
	assert = require("node:assert/strict");

const server = http.createServer((req, res) => {
	const url = new URL(req.url, "http://localhost");
	const filePath = path.resolve("dist", "." + url.pathname);
	if (!filePath.startsWith(path.resolve("dist") + path.sep) && filePath !== path.resolve("dist")) {
		res.writeHead(403);
		res.end();
		return;
	}
	let file = filePath;
	if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file += "/index.html";
	if (!fs.existsSync(file)) {
		res.writeHead(404);
		res.end();
		return;
	}
	res.setHeader(
		"Content-Type",
		{
			html: "text/html; charset=utf-8",
			js: "text/javascript",
			css: "text/css",
			webp: "image/webp",
			woff2: "font/woff2",
			pdf: "application/pdf",
			svg: "image/svg+xml",
		}[file.split(".").pop()] || "application/octet-stream",
	);
	fs.createReadStream(file).pipe(res);
});
(async () => {
	await new Promise((r) => server.listen(0, "127.0.0.1", r));
	const origin = "http://127.0.0.1:" + server.address().port,
		b = await chromium.launch({ channel: "chrome", headless: true });
	try {
		const p = await b.newPage({ reducedMotion: "reduce" }),
			errors = [];
		p.setDefaultTimeout(4000);
		p.on("pageerror", (e) => {
			console.log("ERROR", e.message);
			errors.push(e.message);
		});
		p.on("response", (r) => {
			if (r.status() >= 400) errors.push(r.url());
		});
		await p.addInitScript(() => {
			Object.defineProperty(navigator, "clipboard", {
				value: { writeText: async (t) => (window.testCopy = t) },
			});
		});
		const open = async (url = "/") => {
			await p.goto(origin + url);
			await p.evaluate(async () => await document.fonts.ready);
		};
		const go = async (id) => {
			await p.evaluate(
				(id) => document.getElementById(id).scrollIntoView({ block: "start", behavior: "instant" }),
				id,
			);
			await p.waitForTimeout(110);
		};

		await open();
		const click = (sel) => p.locator(sel).first().click({ timeout: 3300 });
		const state = async (id) => p.locator(id).first().innerText();
		await p.setViewportSize({ width: 1440, height: 900 });
		const linkPositions = (page) =>
			page.locator(".dock a").evaluateAll((links) =>
				links.map((link) => {
					const { x, width } = link.getBoundingClientRect();
					return [x, width];
				}),
			);
		const initialPositions = await linkPositions(p);
		assert.equal(await p.locator("#headline").evaluate((el) => getComputedStyle(el).fontWeight), "500");
		const plateOpacity = () => p.locator(".service-layers .plane").evaluateAll((planes) =>
			planes.map((plane) => Number(getComputedStyle(plane).opacity)),
		);
		await p.locator(".service-layers").evaluate((svg) => {
			const { top, height } = svg.getBoundingClientRect();
			const dockTop = document.querySelector(".dock").getBoundingClientRect().top;
			scrollBy({ top: top + height / 2 - dockTop, behavior: "instant" });
		});
		assert.deepEqual(await plateOpacity(), [1, 1, 1], "Reduced motion shows the complete illustration");
		const pulses = () => p.locator(".service-layers .signal").evaluateAll((nodes) =>
			nodes.flatMap((node) => node.getAnimations().map((animation) => animation.playState)),
		);
		assert.deepEqual(await pulses(), []);
		await p.emulateMedia({ reducedMotion: "no-preference" });
		await p.waitForFunction(() => Number(getComputedStyle(document.querySelector(".service-layers .automation")).opacity) < 1);
		const [automation, code, design] = await plateOpacity();
		assert(design > code && code > automation, "Plates should unfold from top to bottom");
		await go("servicios");
		assert.deepEqual(await plateOpacity(), [1, 1, 1]);
		assert.deepEqual(await pulses(), ["running", "running"]);
		await go("top");
		assert.deepEqual(await pulses(), [], "The pulses stop outside the viewport");
		await click('[data-section="contacto"]');
		const selected = () => p.locator(".dock [aria-current]").getAttribute("data-section");
		await p.waitForFunction(() => document.querySelector("#proyectos").getBoundingClientRect().top < innerHeight / 2);
		assert.equal(await selected(), "contacto", "Intermediate sections must not flash during a jump");
		await p.waitForFunction(() => document.querySelector("#contacto").getBoundingClientRect().top < 100);
		await p.emulateMedia({ reducedMotion: "reduce" });
		await go("top");
		await p.waitForSelector('.dock [data-section="top"][aria-current]');
		await click(".primary");
		await p.waitForTimeout(100);
		assert.equal(new URL(p.url()).hash, "#proyectos");
		assert.equal(await p.locator("#proyectos dialog, .open-list").count(), 0);
		assert.equal(await p.locator(".entry-link:visible").count(), 6);
		await click('.project-choices [href="#buholegal"]');
		assert.match(p.url(), /#buholegal$/);
		await p.keyboard.press("ArrowRight");
		assert.match(p.url(), /#ciudad-bienestar$/);
		await click(".feature[data-active] .to-gallery");
		await click('.gallery [data-step="1"]');
		assert.match(p.url(), /#galeria-buholegal$/);
		const cover = () => state(".gallery [data-active] h4");
		assert.equal(await cover(), "Buholegal");
		await p.locator(".entry-link").nth(2).hover();
		assert.equal(await cover(), "Mi Selección Banorte");
		assert.match(p.url(), /#galeria-buholegal$/, "Preview must not rewrite history");
		await p.locator(".entry-link").nth(3).focus();
		assert.equal(await cover(), "Propiedades Puebla");
		await p.keyboard.press("ArrowRight");
		assert.equal(await cover(), "Landing Banorte");
		await p.keyboard.press("Enter");
		await p.waitForURL("**/caso/landing-promociones-banorte/");
		await click("[data-casebar] a");
		await p.waitForURL("**/#galeria-landing");
		assert.equal(await cover(), "Landing Banorte");
		await click('[data-section="experiencia"]');
		await p.waitForTimeout(120);
		assert.equal(await p.locator("[aria-current=location]").getAttribute("data-section"), "experiencia");
		assert.deepEqual(
			await p
				.locator(".career-list h3")
				.allTextContents()
				.then((names) => names.map((name) => name.trim())),
			["3dev", "Grupo Móvil México", "Apps World", "Buholegal", "IEU"],
		);
		assert.deepEqual(
			await p.locator(".career-list a").evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
			[
				"https://3dev.mx/",
				"/caso/ciudad-bienestar/",
				"/caso/app-promociones-banorte/",
				"/caso/buholegal/",
			],
		);
		assert.match(await state(".career-intro p"), /asistentes de IA/);
		assert.equal(await p.locator(".career-art").count(), 0);
		assert.deepEqual(await linkPositions(p), initialPositions, "Dock links moved while scrolling");
		await p.focus("#download");
		await p.keyboard.press("Tab");
		assert.equal(await p.locator(":focus").getAttribute("href"), "https://3dev.mx/");
		let [dl] = await Promise.all([p.waitForEvent("download"), click("#download")]);
		assert.equal(dl.suggestedFilename(), "CV_Marco_Hernandez.pdf");
		await click('[data-section="contacto"]');
		await p.waitForFunction(() => document.getElementById("globe").width > 400);
		await click("#copy-address");
		assert.equal(await p.evaluate(() => window.testCopy), "marcoa.hj@gmail.com");
		await p.focus("#globe");
		await p.keyboard.press("ArrowLeft");
		assert.match(await state("#hint"), /Volver/);
		await p.keyboard.press("Home");
		assert.match(await state("#hint"), /Arrastra/);
		const bb = await p.locator("#globe").boundingBox();
		await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
		await p.mouse.down();
		await p.mouse.move(bb.x + bb.width * 0.3, bb.y + bb.height * 0.6, { steps: 6 });
		await p.mouse.up();
		assert.match(await state("#hint"), /Volver/);
		await click("#reset");
		await click("#en");
		assert.match(await state("#hint"), /Drag/);
		await click("#theme");
		await p.reload();
		await p.waitForTimeout(250);
		assert.equal(await p.locator("html").getAttribute("lang"), "en");
		assert.equal(await p.locator("html").getAttribute("data-theme"), "light");
		await go("top");
		console.log("OK links, nav, gallery, timeline, PDF, clipboard, language, theme, globe");
		const cases = await p.locator(".case-link, .gallery-cover").evaluateAll((links) => links.map((a) => a.pathname));
		assert.equal(new Set(cases).size, 9);
		for (let u of cases) {
			await open(u);
			assert(await p.locator("h1").isVisible());
			assert(await p.locator("#mh-hero").evaluate((el) => el.naturalWidth > 0));
			for (let [width, height] of [
				[320, 640],
				[390, 844],
				[1440, 900],
			]) {
				await p.setViewportSize({ width, height });
				const sz = await p.evaluate(() => document.documentElement.scrollWidth);
				assert(sz <= width, u + " at " + width);
			}
			if (u.includes("ciudad-bienestar")) {
				let prev = await p.locator("#mh-hero").getAttribute("src");
				await click("#mh-next");
				assert.notEqual(prev, await p.locator("#mh-hero").getAttribute("src"));
			}
		}
		console.log("tested 9 routes");
		await open();
		await click("#es");
		await click("#theme");
		for (const [width, height] of [
			[320, 640],
			[390, 844],
			[430, 932],
			[568, 320],
			[768, 1024],
			[1024, 768],
			[1280, 720],
			[1440, 900],
			[1586, 992],
		]) {
			await p.setViewportSize({ width, height });
			for (const language of ["en", "es"]) {
				await click("#" + language);
				assert.match(await state("#career-title"), language === "en" ? /journey/ : /profesional/);
				const geometry = await p.evaluate(() => {
					const intro = document.querySelector(".intro p");
					const lineHeight = parseFloat(getComputedStyle(intro).lineHeight);
					const main = document.querySelector(".feature[data-active] .pitch p").getBoundingClientRect();
					const next = document
						.querySelector(".feature[data-active] .case-actions")
						.getBoundingClientRect();
					const spansBoundary = (canvasId, sectionId) => {
						const canvas = document.getElementById(canvasId);
						const section = document.getElementById(sectionId);
						const edge = section.getBoundingClientRect().top;
						const { top, bottom } = canvas.getBoundingClientRect();
						return (
							edge - section.previousElementSibling.getBoundingClientRect().bottom >= 35 &&
							top < edge && bottom > edge &&
							getComputedStyle(section).borderTopWidth === "0px" &&
							getComputedStyle(canvas).pointerEvents === "none"
						);
					};
					return {
						width: document.documentElement.scrollWidth,
						introLines: Math.round(intro.getBoundingClientRect().height / lineHeight),
						separated: next.top >= main.bottom,
						nav: document.querySelector(".dock").getBoundingClientRect().right,
						servicesFlow: spansBoundary("workflow", "servicios"),
						galleryGap: document.querySelector("#experiencia").getBoundingClientRect().top -
							document.querySelector("#galeria").getBoundingClientRect().bottom,
						contactFlow: spansBoundary("career-flow", "contacto"),
					};
				});
				assert(
					geometry.introLines === 2 && geometry.width <= width && geometry.nav <= width && geometry.separated &&
						geometry.servicesFlow && geometry.contactFlow && geometry.galleryGap >= 54,
					JSON.stringify({ width, language, geometry }),
				);
			}
		}
		const mobile = await b.newPage({
			viewport: { width: 390, height: 844 },
			isMobile: true,
			hasTouch: true,
			reducedMotion: "reduce",
		});
		await mobile.goto(origin + "/#contacto");
		await mobile.waitForFunction(() => document.querySelector("#globe").width > 400, null, {
			timeout: 4500,
		});
		const cd = await mobile.context().newCDPSession(mobile);
		async function swipe(sel) {
			let rect = await mobile.locator(sel).boundingBox();
			let y = rect.y + rect.height * 0.5;
			for (let j = 0; j <= 7; j++)
				await cd.send("Input.dispatchTouchEvent", {
					type: j === 0 ? "touchStart" : j === 7 ? "touchEnd" : "touchMove",
					touchPoints: j === 7 ? [] : [{ x: rect.x + rect.width * (0.74 - 0.068 * j), y }],
				});
		}
		await swipe("#globe");
		assert.match(await mobile.locator("#hint").innerText(), /Volver/);
		await mobile.locator("#reset").tap();
		const contactPositions = await linkPositions(mobile);
		await mobile.locator('[data-section="experiencia"]').tap();
		await mobile.waitForTimeout(180);
		assert.deepEqual(await linkPositions(mobile), contactPositions, "Mobile dock links moved");
		const last = await mobile.locator(".career-list li").last().boundingBox();
		const dock = await mobile.locator(".dock").boundingBox();
		assert(last.y + last.height < dock.y, "The dock covers the last career entry");
		await mobile.locator('.career-list a[href="/caso/ciudad-bienestar/"]').tap();
		await mobile.waitForURL("**/caso/ciudad-bienestar/");
		await mobile.locator('[data-section="proyectos"]').tap();
		await mobile.waitForURL("**/#proyectos");
		await swipe(".feature[data-active] .feature-photo");
		await mobile.waitForURL("**/#buholegal");
		await mobile.locator(".feature[data-active] .to-gallery").tap();
		await mobile.waitForURL("**/#galeria");
		assert.equal(await mobile.locator(".entry-thumb:visible").count(), 6);
		await mobile.locator(".entry-thumb").last().tap();
		await mobile.waitForURL("**/#galeria-campanas");
		await swipe(".gallery [data-active] .gallery-cover");
		await mobile.waitForURL("**/#galeria");
		assert.equal(await mobile.locator(".gallery [data-active] h4").innerText(), "Las Cholulas");
		const strip = await mobile.locator(".gallery-index").boundingBox();
		assert(strip.y + strip.height < dock.y, "The dock covers gallery thumbnails");
		console.log("OK touch");
		console.log("errors", errors);
		assert.deepEqual(errors, []);
	} finally {
		await b.close();
		server.close();
	}
})().catch((e) => {
	console.error(e);
	process.exit(1);
});
