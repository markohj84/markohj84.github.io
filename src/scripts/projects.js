import { bindSwipe } from "./project-swipe.js";

function setupProjects(block) {
	const track = block.querySelector(".project-slides");
	const slides = [...track.children];
	const choices = [...block.querySelectorAll(".project-choices a, .entry-thumb")];
	const entries = [...block.querySelectorAll(".entry-link")];
	const counter = block.querySelector(".project-count span");
	const status = block.querySelector(".project-status");
	let current = 0;

	function select(index, userAction = true) {
		current = (index + slides.length) % slides.length;
		const active = slides[current];
		const onChoice = choices.includes(document.activeElement);
		const onEntry = entries.includes(document.activeElement);
		const inSlide = track.contains(document.activeElement);
		slides.forEach((slide) => {
			slide.toggleAttribute("data-active", slide === active);
			slide.inert = slide !== active;
		});
		entries.forEach((link, i) => link.toggleAttribute("data-preview", i === current));
		choices.forEach((link, i) => {
			if (i === current) link.setAttribute("aria-current", "true");
			else link.removeAttribute("aria-current");
		});
		if (counter) counter.textContent = String(current + 1).padStart(2, "0");
		if (!userAction) return;

		// Switching in place must not scroll the page or add a history entry per swipe.
		history.replaceState(history.state, "", "#" + active.dataset.slide);
		if (onChoice) choices[current].focus({ preventScroll: true });
		else if (onEntry) entries[current].focus({ preventScroll: true });
		else if (inSlide) active.querySelector("a").focus({ preventScroll: true });
		const title = [...active.querySelectorAll("h3,h4")].map((h) => h.innerText).join(", ");
		status.textContent = current + 1 + " / " + slides.length + " · " + title;
	}

	// Services, case pages and shared links can point directly at any slide.
	function fromHash() {
		const id = location.hash.slice(1);
		const index = slides.findIndex((slide) => slide.dataset.slide === id);
		if (index >= 0) select(index, false);
	}
	select(0, false);
	fromHash();
	window.addEventListener("hashchange", fromHash);
	window.addEventListener("pageshow", fromHash);
	// A preview leaves the URL alone. The row itself always opens the case.
	entries.forEach((link, i) => {
		link.addEventListener("pointermove", (event) => {
			if (event.pointerType === "mouse" && i !== current && !track.contains(document.activeElement))
				select(i, false);
		});
		link.addEventListener("focus", () => select(i, false));
	});
	choices.forEach((link, i) =>
		link.addEventListener("click", (event) => {
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			select(i);
		}),
	);
	block.querySelectorAll("[data-step]").forEach((button) => {
		button.addEventListener("click", () => select(current + Number(button.dataset.step)));
	});
	block.addEventListener("keydown", (event) => {
		if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
		if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
		event.preventDefault();
		select(current + (event.key === "ArrowRight" ? 1 : -1));
	});

	bindSwipe(track, (step) => select(current + step));
}

document.querySelectorAll(".project-block").forEach(setupProjects);
