import { bindSwipe } from "./project-swipe.js";

function setupProjects(block) {
	const track = block.querySelector(".project-slides");
	const groups = [...track.children];
	if (groups.length < 2) return;
	const count = block.querySelector(".project-count span");
	const status = block.querySelector(".project-status");
	let current = 0;

	function select(index, userAction = true) {
		const focused = [...groups[current].children].indexOf(document.activeElement);
		current = (index + groups.length) % groups.length;
		const active = groups[current];
		groups.forEach((group) => {
			group.toggleAttribute("data-active", group === active);
			group.inert = group !== active;
		});
		count.textContent = active.dataset.range;
		if (!userAction) return;

		// Keep the same column under keyboard focus and avoid one history entry per swipe.
		history.replaceState(history.state, "", "#" + active.firstElementChild.dataset.project);
		if (focused >= 0) (active.children[focused] ?? active.firstElementChild).focus({ preventScroll: true });
		const titles = [...active.querySelectorAll("h3")].map((title) => title.innerText);
		status.textContent = count.parentElement.innerText + " · " + titles.join(", ");
	}

	function fromHash() {
		const id = location.hash.slice(1);
		const index = id === "proyectos" ? 0 : groups.findIndex((group) =>
			[...group.children].some((card) => card.dataset.project === id),
		);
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
