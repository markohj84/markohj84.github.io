import { bindSwipe } from "./project-swipe.js";

// Measure one slot so the same motion works for both columns and stacked rows.
function slideByOne(cards, leaving, step) {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const [first, second] = cards;
	const dx = second.offsetLeft - first.offsetLeft;
	const dy = second.offsetTop - first.offsetTop;
	const at = (n) => ({ transform: `translate(${dx * n}px, ${dy * n}px)`, visibility: "visible" });
	const timing = { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
	for (const card of cards) card.animate([at(step), at(0)], timing);
	// All inactive cards sit in the first grid cell, including the one exiting at the far end.
	const start = step > 0 ? 0 : cards.length - 1;
	leaving.animate([at(start), at(start - step)], timing);
}

function setupProjects(block) {
	const track = block.querySelector(".project-slides");
	const slides = [...track.children];
	const size = track.querySelectorAll("[data-active]").length;
	if (slides.length <= size) return;
	const count = block.querySelector(".project-count span");
	const status = block.querySelector(".project-status");
	let current = 0;

	function select(index, userAction = true) {
		const next = (index + slides.length) % slides.length;
		if (next === current) return;
		const step = index - current;
		const previous = [...track.querySelectorAll("[data-active]")];
		const focused = previous.indexOf(document.activeElement);
		for (const slide of slides) {
			for (const animation of slide.getAnimations()) animation.cancel();
		}

		// Keep tab order identical to visual order, including the last → first wrap.
		current = next;
		const ordered = [...slides.slice(current), ...slides.slice(0, current)];
		if (step === 1) track.append(track.firstElementChild);
		else if (step === -1) track.prepend(track.lastElementChild);
		else track.append(...ordered);
		ordered.forEach((slide, i) => {
			slide.toggleAttribute("data-active", i < size);
			slide.inert = i >= size;
		});
		count.textContent = String(current + 1).padStart(2, "0");
		if (focused >= 0) ordered[focused].focus({ preventScroll: true });
		if (!userAction) return;

		const visible = ordered.slice(0, size);
		slideByOne(visible, step > 0 ? previous[0] : previous.at(-1), step);
		history.replaceState(history.state, "", "#" + visible[0].dataset.project);
		status.textContent = count.parentElement.innerText + " · " +
			visible.map((card) => card.querySelector("h3").innerText).join(", ");
	}

	function fromHash() {
		const id = location.hash.slice(1);
		const index = id === "proyectos" ? 0 : slides.findIndex((slide) => slide.dataset.project === id);
		if (index >= 0) select(index, false);
	}
	fromHash();
	window.addEventListener("hashchange", fromHash);
	window.addEventListener("pageshow", fromHash);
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
