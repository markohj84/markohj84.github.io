const root = document.documentElement;
const theme = document.querySelector("#theme");
const toggle = document.querySelector(".switch");
const dock = document.querySelector(".dock");
const links = [...dock.querySelectorAll("a")];
function sync() {
	const english = root.dataset.lang === "en";
	root.lang = root.dataset.lang;
	dock.ariaLabel = english ? "Main" : "Principal";
	for (const btn of toggle.querySelectorAll("button"))
		btn.setAttribute("aria-pressed", btn.id === root.lang);
	theme.ariaLabel = english ? "Toggle theme" : "Cambiar tema";
	theme.setAttribute("aria-pressed", root.dataset.theme === "light");
}
sync();
toggle.addEventListener("click", (e) => {
	const btn = e.target.closest("button");
	if (!btn) return;
	root.dataset.lang = btn.id;
	try {
		localStorage.setItem("mh_lang", btn.id);
	} catch {}
	sync();
	document.dispatchEvent(new Event("portfolio:language"));
});
theme.onclick = () => {
	root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
	try {
		localStorage.setItem("mh_theme", root.dataset.theme);
	} catch {}
	sync();
	document.dispatchEvent(new Event("portfolio:theme"));
};
const sections = links.map((a) => document.getElementById(a.dataset.section));
if (sections.every(Boolean)) {
	let last = -1;
	let scrollTimer;
	function markCurrent(current) {
		if (current === last) return;
		last = current;
		links.forEach((a, i) =>
			i === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
		);
	}
	function update() {
		const mid = innerHeight * 0.45;
		markCurrent(sections.findLastIndex((s) => s.getBoundingClientRect().top <= mid));
	}

	// Leave the destination highlighted while scrolling past intermediate sections.
	function resumeTracking() {
		clearTimeout(scrollTimer);
		scrollTimer = undefined;
		update();
	}
	function resumeWhenIdle() {
		clearTimeout(scrollTimer);
		// Fallback for browsers without scrollend and clicks that don't move the page.
		scrollTimer = setTimeout(resumeTracking, 250);
	}
	function trackPosition() {
		if (scrollTimer) resumeWhenIdle();
		else update();
	}
	document.addEventListener("click", (event) => {
		if (
			event.defaultPrevented ||
			event.button !== 0 ||
			event.metaKey ||
			event.ctrlKey ||
			event.shiftKey ||
			event.altKey
		) return;
		const anchor = event.target.closest('a[href^="#"], a[href^="/#"]');
		if (!anchor) return;
		const target = sections.findIndex((s) => "#" + s.id === anchor.hash);
		if (target === -1) return;
		markCurrent(target);
		resumeWhenIdle();
	});
	update();
	addEventListener("scroll", trackPosition, { passive: true });
	addEventListener("resize", trackPosition);
	addEventListener("scrollend", resumeTracking);
}
