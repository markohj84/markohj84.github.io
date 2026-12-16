const portrait = document.querySelector(".portrait");
const button = portrait.querySelector(".portrait-switch");
const photo = portrait.querySelector(".photo");
const sprite = portrait.querySelector(".sprite");
const canvas = portrait.querySelector("canvas");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const mask = new Image();
mask.src = "/assets/portfolio/marco-mask.svg";

// The page uses ordinary images at rest. Rasterize just the two aligned silhouettes
// during a transition, keeping the workflow visible through the transparent pixels.
function makeDissolve() {
	const cols = 96, rows = 120;
	const box = photo.getBoundingClientRect();
	const unit = Math.max(1, Math.min(12, Math.ceil(box.width * devicePixelRatio / cols)));
	const width = canvas.width = unit * cols;
	const height = canvas.height = unit * rows;
	const ctx = canvas.getContext("2d");
	const jade = getComputedStyle(portrait).getPropertyValue("--jade").trim();

	function layer(image) {
		const rect = image.getBoundingClientRect();
		const buffer = document.createElement("canvas");
		buffer.width = width;
		buffer.height = height;
		const brush = buffer.getContext("2d");
		brush.drawImage(image, (rect.x - box.x) * width / box.width, (rect.y - box.y) * height / box.height,
			rect.width * width / box.width, rect.height * height / box.height);
		if (image === photo) {
			brush.globalCompositeOperation = "destination-in";
			brush.drawImage(mask, 0, 0, width, height);
		}
		return buffer;
	}
	const images = [layer(photo), layer(sprite)];
	for (const image of images) ctx.drawImage(image, 0, 0, cols, rows);
	const silhouette = ctx.getImageData(0, 0, cols, rows).data;
	const timing = new Float32Array(cols * rows);
	const sparks = [];
	for (let i = 0; i < timing.length; i++) {
		const x = i % cols, y = Math.floor(i / cols);
		// An irregular diagonal front travels from the blazer to the hairline.
		timing[i] = 0.12 + (0.94 - y / rows) * 0.79 + (x / cols - 0.5) * 0.2
			+ 0.024 * Math.sin(x / 6 + y / 9) + (Math.random() - 0.5) * 0.13;
		if (silhouette[4 * i + 3] < 100 || Math.random() > 0.34) continue;
		const drift = (x / cols - 0.5) * Math.random() * 46;
		sparks.push({ x, y, at: timing[i], drift, size: 0.25 + Math.random() * 0.8 });
	}

	return (progress) => {
		ctx.clearRect(0, 0, width, height);
		// Draw whole runs together so only the melting edge needs individual tiles.
		for (let y = 0; y < rows; y++) {
			let start = 0;
			while (start < cols) {
				const pixel = timing[y * cols + start] <= progress;
				let end = start + 1;
				while (end < cols && (timing[y * cols + end] <= progress) === pixel) end++;
				const x = start * unit, top = y * unit, w = (end - start) * unit;
				ctx.drawImage(images[Number(pixel)], x, top, w, unit, x, top, w, unit);
				start = end;
			}
		}
		ctx.fillStyle = jade;
		for (const spark of sparks) {
			const age = (progress - spark.at) / 0.115;
			if (age < -0.25 || age > 1) continue;
			const t = Math.max(0, age);
			const size = unit * spark.size * (1 - t * 0.7);
			ctx.globalAlpha = 0.84 * (age < 0 ? 1 + age * 4 : (1 - t) ** 2);
			ctx.fillRect(Math.round((spark.x + t * spark.drift) * unit),
				Math.round((spark.y + t * 3) * unit), size, size);
		}
		ctx.globalAlpha = 1;
	};
}

let draw, frame, previous, demo;
let progress = 0, target = 0;
function settle() {
	cancelAnimationFrame(frame);
	progress = target;
	draw = undefined;
	canvas.hidden = true;
	canvas.width = canvas.height = 0;
}
function step(now) {
	const delta = (now - previous) / 1050;
	previous = now;
	progress = target ? Math.min(1, progress + delta) : Math.max(0, progress - delta);
	if (progress === target) return settle();
	draw(progress);
	frame = requestAnimationFrame(step);
}
function show(avatar) {
	target = Number(avatar);
	portrait.toggleAttribute("data-avatar", avatar);
	if (reduced.matches || !mask.naturalWidth || progress === target) return settle();
	if (draw) return; // A second tap reverses the same wave.
	try {
		draw = makeDissolve();
	} catch {
		// A browser that disallows pixel readback can still show both portraits.
		return settle();
	}
	previous = performance.now();
	canvas.hidden = false;
	step(previous);
}

function stopDemo() {
	if (demo) {
		clearTimeout(demo);
		demo = undefined;
		target = 0;
		portrait.removeAttribute("data-avatar");
		settle();
	} else if (draw) settle();
}

async function init() {
	try {
		await Promise.all([photo.decode(), sprite.decode()]);
	} catch {
		return; // A failed optional asset must leave the original portrait usable.
	}
	button.hidden = false;
	button.addEventListener("click", () => {
		clearTimeout(demo);
		demo = undefined;
		show(!target);
	});
	if (!reduced.matches && !document.hidden && (!location.hash || location.hash === "#top")) {
		demo = setTimeout(() => {
			show(true);
			demo = setTimeout(() => {
				demo = undefined;
				show(false);
			}, 3350);
		}, 2200);
	}
	reduced.addEventListener("change", stopDemo);
	document.addEventListener("visibilitychange", stopDemo);
	new IntersectionObserver(([entry]) => {
		if (entry.intersectionRatio < 0.35) stopDemo();
	}, { threshold: 0.35 }).observe(button);
}

init();
