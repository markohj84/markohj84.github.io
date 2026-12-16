import { bindSwipe } from "./project-swipe.js";

function setupProjects(block) {
	const track = block.querySelector(".project-slides");
	const slides = [...track.children];
	if (slides.length < 2) return;
	const count = block.querySelector(".project-count span");
	const status = block.querySelector(".project-status");
	let current = 0;

	function select(index, userAction = true) {
		const focused = document.activeElement === slides[current];
		current = (index + slides.length) % slides.length;
		const active = slides[current];
		for (const slide of slides) {
			slide.toggleAttribute("data-active", slide === active);
			slide.inert = slide !== active;
		}
		count.textContent = String(current + 1).padStart(2, "0");
		if (focused) active.focus({ preventScroll: true });
		if (!userAction) return;

		// Keep Back useful without creating a history entry for every swipe.
		history.replaceState(history.state, "", "#" + active.dataset.project);
		status.textContent = count.parentElement.innerText + " · " + active.querySelector("h3").innerText;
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
