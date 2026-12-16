// The portrait sits above this canvas. All coordinates are relative to the sphere.
const canvas = document.querySelector("#particles");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const tau = 2 * Math.PI;
let width, height, rx, ry, scale, jade, blue, gold, rows, edge, titleBottom;
let visible = false;
let time = 0;
let frame = 0;
let last = 0;

function resize() {
	width = canvas.clientWidth;
	height = canvas.clientHeight;
	if (!width || !height) return;
	const ratio = Math.min(window.devicePixelRatio, 2, 2000 / Math.max(width, height));
	canvas.width = Math.round(width * ratio);
	canvas.height = Math.round(height * ratio);
	ctx.setTransform(ratio, 0, 0, ratio, width * ratio / 2, height * ratio * 0.48);
	rx = Math.min(width * 0.407, height * 0.55);
	ry = Math.min(height * 0.466, rx * 1.29);
	const headline = document.querySelector("#headline").getBoundingClientRect();
	const rect = canvas.getBoundingClientRect();
	edge = headline.right - rect.left - width / 2;
	titleBottom = headline.bottom - rect.top - height * 0.48;
	scale = Math.max(0.64, Math.min(1.3, rx / 410));
	rows = Math.round(Math.max(34, Math.min(90, rx / 5.4)));
	palette();
}

function palette() {
	const light = document.documentElement.dataset.theme === "light";
	jade = getComputedStyle(canvas).color;
	blue = light ? "#126394" : "#86cfff";
	gold = light ? "#975310" : "#ffc573";
	draw();
}

// Sample a gently undulating surface in latitude and longitude, then tilt
// it toward the viewer. Projected points naturally collect along the rim.
function sphere() {
	const tilt = 0.29 + 0.055 * Math.sin(time * 0.28);
	const ct = Math.cos(tilt), st = Math.sin(tilt);
	const spin = time * 0.065;
	const columns = rows * 2;
	const step = tau / columns;
	const size = 1.8 * scale;
	ctx.fillStyle = jade;
	for (let i = 1; i < rows; i++) {
		const latitude = (i / rows - 0.5) * Math.PI;
		const y = Math.sin(latitude), radius = Math.cos(latitude);
		const twist = spin + 0.26 * Math.sin(3 * latitude + time * 0.21);
		const ripple = 0.023 * Math.sin(6 * latitude - time * 0.34);
		for (let j = 0; j < columns; j++) {
			const angle = step * j + twist;
			const x = radius * Math.cos(angle);
			const z = radius * Math.sin(angle);
			const wave = Math.sin(angle * 3 + latitude * 4 - time * 0.34);
			const bend = 1 + ripple + 0.047 * radius * wave;
			const depth = y * st + z * ct;
			const u = x * bend + 0.075 * y + 0.045;
			const v = (y * ct - z * st) * bend + 0.045 * x * wave;
			const rim = 1 - Math.min(1, Math.abs(depth) * 3);
			// Fade around the last line of the title without cutting a flat edge into the sphere.
			const distance = (v * ry - titleBottom) / ry + 0.13;
			const clearance = u * rx - edge + rx * distance * distance;
			const fade = Math.min(1, Math.max(0, clearance / (rx * 0.16)));
			const alpha = (depth < 0 ? 0.06 : 0.94) + 0.36 * rim;
			ctx.globalAlpha = Math.min(1, alpha * fade * (0.24 + 0.76 * radius) * (0.84 + 0.16 * wave));
			ctx.fillRect(u * rx, v * ry, size, size);
		}
	}
	ctx.globalAlpha = 1;
}

function orbit(angle, a, b, offset, color, phase) {
	ctx.save();
	ctx.translate(0, offset * ry);
	ctx.rotate(angle);
	const gradient = ctx.createLinearGradient(-a, 0, a, 0);
	gradient.addColorStop(0, color);
	gradient.addColorStop(0.5, jade);
	gradient.addColorStop(1, color);
	ctx.strokeStyle = gradient;
	ctx.globalAlpha = 0.74;
	ctx.lineWidth = Math.max(0.55, 0.82 * scale);
	ctx.beginPath();
	ctx.ellipse(0, 0, a, b, 0, 0, tau);
	ctx.stroke();
	ctx.globalAlpha = 1;
	ctx.translate(a * Math.cos(phase), b * Math.sin(phase));
	ctx.fillStyle = ctx.shadowColor = color;
	ctx.shadowBlur = 12 * scale;
	ctx.beginPath();
	ctx.arc(0, 0, 4.5 * scale, 0, tau);
	ctx.fill();
	ctx.fill();
	ctx.restore();
}

function draw() {
	if (!width || !height) return;
	ctx.clearRect(-width / 2, -height * 0.48, width, height);
	sphere();
	orbit(0.49, rx * 1.02, ry * 0.39, -0.17, blue, 2.91 + time * 0.23);
	orbit(-0.52, rx * 1.13, ry * 0.405, 0.09, gold, -0.79 - time * 0.19);
	orbit(-0.08, rx * 1.11, ry * 0.43, 0.27, jade, 2.16 + time * 0.16);
}

function animate(now) {
	frame = requestAnimationFrame(animate);
	if (now - last < 1000 / 30 - 1) return;
	if (last) time += Math.min(now - last, 80) / 1000;
	last = now;
	draw();
}

function syncMotion() {
	cancelAnimationFrame(frame);
	last = 0;
	if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(animate);
}

const observer = new ResizeObserver(resize);
observer.observe(canvas);
observer.observe(document.querySelector("#headline"));
// Ignore the strip obscured by the sticky header when navigating to Services.
new IntersectionObserver(
	([entry]) => {
		visible = entry.isIntersecting;
		syncMotion();
	},
	{ rootMargin: "-86px 0px 0px" },
).observe(canvas);
motion.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
document.addEventListener("portfolio:theme", palette);
