import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
const firstCase = "/caso/app-promociones-banorte/";
const cases = readdirSync("dist/caso", { withFileTypes: true })
	.filter((f) => f.isDirectory())
	.map((f) => f.name);
test("five navigation targets and all case pages", () => {
	for (const id of ["top", "servicios", "proyectos", "experiencia", "contacto"]) {
		assert(html.includes('id="' + id + '"'));
		assert(html.includes('href="/#' + id + '"'));
	}
	assert(cases.length >= 9);
	assert.equal(html.match(/class="all-cases"[^>]*href="([^"]+)"/)?.[1], firstCase);
	assert(!html.includes('href="/casos/"'));
	const slides = [...html.matchAll(/<a [^>]*data-project="[^"]+"[^>]*href="\/caso\/([^/]+)\/"/g)];
	const projects = slides.map(([, slug]) => slug);
	assert.deepEqual(slides.filter(([tag]) => tag.includes("data-active")).map(([, slug]) => slug), projects.slice(0, 3));
	assert(slides.slice(3).every(([tag]) => tag.includes("inert")));
	assert.deepEqual(projects.slice(0, 3), ["app-promociones-banorte", "buholegal", "ciudad-bienestar"]);
	assert.deepEqual(projects.sort(), cases.slice().sort());
	assert(!html.includes('id="galeria"'));
	const legacy = readFileSync("dist/casos/index.html", "utf8");
	assert(legacy.includes("url=" + firstCase));
	assert(!legacy.includes("case-index"));
});
test("the stack includes AI and automation between experience and contact", () => {
	const start = html.indexOf('id="stack"');
	const end = html.indexOf('id="contacto"');
	assert(html.indexOf('id="experiencia"') < start && start < end);
	const lists = [...html.slice(start, end).matchAll(/<ul>(.*?)<\/ul>/gs)];
	assert.deepEqual(lists.map(([, list]) => [...list.matchAll(/<li>(.*?)<\/li>/g)].map(([, item]) => item)), [
		["Figma", "Adobe XD", "Photoshop", "Illustrator", "Maze · Hotjar"],
		["HTML5", "CSS3", "JavaScript", "Bootstrap", "WordPress"],
		["Git · GitLab", "Sourcetree", "Jira", "Slack", "Design Thinking"],
		["ChatGPT · Gemini", "Claude API · Claude Code", "Antigravity · Stitch", "n8n · Make", "WhatsApp Cloud API"],
	]);
});
test("internal links and media exist", () => {
	for (const url of ["/", ...cases.map((c) => "/caso/" + c + "/")]) {
		const page = readFileSync("dist" + url + "index.html", "utf8");
		assert(page.includes('aria-label="Marco Hernández"'), url + " wordmark");
		assert(!page.includes('id="theme"'), url + " theme switch");
		const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
		assert.equal(ids.length, new Set(ids).size, url + " duplicate ids");
		for (const [, attribute, value] of page.matchAll(/\s(href|src|srcset)="([/#][^"]*)"/g)) {
			if (attribute === "srcset") {
				for (const candidate of value.split(",")) {
					const [pathname] = candidate.trim().split(/\s+/);
					assert(existsSync("dist" + pathname), url + " " + pathname);
				}
				continue;
			}
			const link = value;
			const [pathname, hash] = link.split("#");
			if (pathname) assert(existsSync("dist" + pathname), url + " " + pathname);
			if (hash) assert((pathname === "/" ? html : page).includes('id="' + hash + '"'), link);
		}
	}
});
test("CV and primary contact options", () => {
	assert.match(html.slice(html.indexOf('id="contacto"')), /class="visit-studio" href="https:\/\/3dev\.mx\/"/);
	assert.equal(readFileSync("public/uploads/CV_Marco_Hernandez.pdf").subarray(0, 5).toString(), "%PDF-");
	for (const link of [
		"/uploads/CV_Marco_Hernandez.pdf",
		"mailto:marcoa.hj@gmail.com",
		"https://wa.me/522223576770",
	])
		assert(html.includes(link));
});

test("the tour visits every case once before returning to Banorte", () => {
	const tour = new Map();
	let url = firstCase;
	for (let i = 0; i < cases.length; i++) {
		const page = readFileSync("dist" + url + "index.html", "utf8");
		assert(!page.includes('href="/casos/'));
		const [back, prev, next] = [...page.split("data-casebar")[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
		assert.equal(back, "/#proyectos");
		tour.set(url, { prev, next });
		url = next;
	}
	assert.equal(url, firstCase);
	assert.deepEqual([...tour.keys()].sort(), cases.map((slug) => "/caso/" + slug + "/").sort());
	for (const [path, { next }] of tour) assert.equal(tour.get(next).prev, path);
});
