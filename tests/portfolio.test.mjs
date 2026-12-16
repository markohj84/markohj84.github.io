import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
const index = readFileSync("dist/casos/index.html", "utf8");
const cases = readdirSync("dist/caso", { withFileTypes: true })
	.filter((f) => f.isDirectory())
	.map((f) => f.name);
test("five sections and all case pages", () => {
	for (const id of ["top", "servicios", "proyectos", "experiencia", "contacto"]) {
		assert(html.includes('id="' + id + '"'));
		assert(html.includes('href="/#' + id + '"'));
	}
	assert(cases.length >= 9);
	assert.equal(html.match(/href="\/casos\/"/g)?.length, 1);
	assert.equal(html.match(/data-slide="/g)?.length, 3);
	assert(!html.includes('id="galeria"'));
	for (const slug of cases) assert(index.includes('href="/caso/' + slug + '/"'), slug);
});
test("internal links and media exist", () => {
	for (const url of ["/", "/casos/", ...cases.map((c) => "/caso/" + c + "/")]) {
		const page = readFileSync("dist" + url + "index.html", "utf8");
		assert(page.includes('aria-label="Marco Hernández"'), url + " wordmark");
		assert(!page.includes('id="theme"'), url + " theme switch");
		const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
		assert.equal(ids.length, new Set(ids).size, url + " duplicate ids");
		for (const [, link] of page.matchAll(/\s(?:href|src|srcset)="([/#][^"]*)"/g)) {
			const [pathname, hash] = link.split("#");
			if (pathname) assert(existsSync("dist" + pathname), url + " " + pathname);
			if (hash) assert((pathname === "/" ? html : pathname === "/casos/" ? index : page).includes('id="' + hash + '"'), link);
		}
	}
});
test("CV and primary contact options", () => {
	assert.equal(readFileSync("public/uploads/CV_Marco_Hernandez.pdf").subarray(0, 5).toString(), "%PDF-");
	for (const link of [
		"/uploads/CV_Marco_Hernandez.pdf",
		"mailto:marcoa.hj@gmail.com",
		"https://wa.me/522223576770",
	])
		assert(html.includes(link));
});

test("case navigation follows project order and returns to the corresponding index row", () => {
	assert(!html.includes('id="lista"'));
	const links = (s) => [...s.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
	const ordered = links(index).filter((href) => href.startsWith("/caso/"));
	assert.deepEqual([...new Set(ordered)].sort(), cases.map((slug) => "/caso/" + slug + "/").sort());
	assert.equal(ordered.length, cases.length);

	for (const [i, url] of ordered.entries()) {
		const page = readFileSync("dist" + url + "index.html", "utf8");
		const [back, prev, next] = links(page.split("data-casebar")[1]);
		assert.equal(prev, ordered.at(i - 1), url + " previous");
		assert.equal(next, ordered[(i + 1) % ordered.length], url + " next");
		assert.equal(back, "/casos/#" + url.split("/")[2]);
	}
});
