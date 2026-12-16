const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const layers = document.querySelector(".service-layers");
const dock = document.querySelector(".dock");
const planes = [".design-plane", ".frontend", ".automation"].map((name) => layers.querySelector(name));
const guides = layers.querySelector(".guides");
let frame = 0;
let inView = false;

function ease(value) {
	const t = Math.max(0, Math.min(1, value));
	return t * t * (3 - 2 * t);
}

// Read only the stationary SVG. Its inner groups unfold without moving the page.
function unfold() {
	frame = 0;
	const { top, height } = layers.getBoundingClientRect();
	// Start above the floating navigation, especially on small screens.
	const visible = dock.getBoundingClientRect().top - top;
	const progress = visible / Math.min(height * 1.12, innerHeight * 0.58);
	layers.toggleAttribute("data-flowing", progress >= 0.9 && top + height > 0);
	planes.forEach((plane, i) => {
		const amount = ease((progress - i * 0.19) / 0.56);
		plane.style.opacity = amount;
		plane.style.transform = `translateY(${(1 - amount) * (84 - i * 78)}px)`;
	});
	guides.style.opacity = ease((progress - 0.28) / 0.65);
}

function schedule() {
	if (!frame) frame = requestAnimationFrame(unfold);
}

function syncLayers() {
	if (reduced.matches || !inView) {
		layers.removeAttribute("data-flowing");
		removeEventListener("scroll", schedule);
		removeEventListener("resize", schedule);
		cancelAnimationFrame(frame);
		frame = 0;
		for (const part of [...planes, guides]) {
			part.style.removeProperty("opacity");
			part.style.removeProperty("transform");
		}
		return;
	}
	addEventListener("scroll", schedule, { passive: true });
	addEventListener("resize", schedule);
	unfold();
}

new IntersectionObserver(([entry]) => {
	inView = entry.isIntersecting;
	syncLayers();
}, { rootMargin: "120px 0px" }).observe(layers);
reduced.addEventListener("change", syncLayers);

// Only animate a first entrance from below. Direct links and keyboard focus stay readable.
const entrances = new IntersectionObserver((entries, observer) => {
	for (const { target, isIntersecting, boundingClientRect } of entries) {
		if (!isIntersecting) continue;
		observer.unobserve(target);
		if (reduced.matches || boundingClientRect.top < innerHeight * 0.55 || target.matches(":focus-within")) continue;
		target.classList.add("entering");
	}
});

function clearEntrance(event) {
	if (event.animationName === "section-enter") event.target.classList.remove("entering");
}
document.addEventListener("animationend", clearEntrance);
document.addEventListener("animationcancel", clearEntrance);

document.querySelectorAll(`
	.services .eyebrow, #service-title, .services li,
	.project-heading, .project-slides, .all-cases,
	.career-intro, .career-list li,
	.stack-intro, .stack-group,
	#contacto .word > *, #contacto .art, #contacto .bottom
`).forEach((element) => entrances.observe(element));
