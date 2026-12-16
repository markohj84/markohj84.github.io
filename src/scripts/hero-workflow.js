// Decorative workflow. Each pulse reaches a node as the next branch starts.
const canvas = document.querySelector("#workflow");
const ctx = canvas.getContext("2d");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const icons = {
	trigger: "M13 2 4 14h7l-1 8 10-13h-8z",
	branch: "M3 12h4q5 0 5-5V5h5M8 12q4 0 4 5v2h5M15 2l3 3-3 3M15 16l3 3-3 3",
	code: "M7 7 2 12l5 5m10-10 5 5-5 5M14 4l-4 16",
	data: "M3 6a9 3.5 0 1 0 18 0a9 3.5 0 1 0-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0",
	spark: "M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6m-3-3h6",
	send: "M2 10 22 2l-8 20-3-9zM11 13 22 2",
	check: "M4 12l5 5L20 6",
};
const glyphs = Object.fromEntries(Object.entries(icons).map(([name, d]) => [name, new Path2D(d)]));
// A signal traverses the diagram in 12 seconds, with another halfway behind it.
const interval = 6;
const elapsed = (arrival) => (time + 2 * interval - arrival) % interval;
let width, height, unit, jade, bg;
let nodes, paths;
let time = 1.86;
let visible = false;
let frame = 0;
let last = 0;

// Use rounded elbows, keeping the same radius and line weight on every aspect ratio.
function route(start, end, points) {
	const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
	const coords = points.map(([x, y]) => [x * width, y * height]);
	let d = "M" + coords[0];
	for (let i = 1; i < coords.length - 1; i++) {
		const [x, y] = coords[i];
		const [px, py] = coords[i - 1];
		const [nx, ny] = coords[i + 1];
		const radius = Math.min(28 * unit, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
		d += " L" + [x + Math.sign(px - x) * radius, y + Math.sign(py - y) * radius];
		d += " Q" + [x, y] + " " + [x + Math.sign(nx - x) * radius, y + Math.sign(ny - y) * radius];
	}
	d += " L" + coords.at(-1);
	path.setAttribute("d", d);
	return { start, end, path, line: new Path2D(d), length: path.getTotalLength() };
}

// Positions are fractions of the hero. The third value is the signal's arrival in seconds.
// Sharing the endpoints keeps the illumination in sync when the path branches.
function stage(icon, x, y, at) {
	nodes.push([icon, x, y, at]);
	return [x, y, at];
}

function connect(from, to, ...via) {
	paths.push(route(from[2], to[2], [from, ...via, to]));
}

function desktop() {
	const heroTop = canvas.getBoundingClientRect().top;
	const heading = document.querySelector("#headline").getBoundingClientRect();
	const actions = document.querySelector(".actions").getBoundingClientRect();
	const dockSpace = innerHeight - document.querySelector(".dock").getBoundingClientRect().top;
	const top = Math.min(0.083, ((heading.top - heroTop) * 0.52) / height);
	const lowerGap = height - dockSpace - (actions.bottom - heroTop);
	const bottom = Math.min(0.874, 1 - (dockSpace + lowerGap * 0.5) / height);
	const trigger = stage("trigger", 0.17, top, 1);
	const split = stage("branch", 0.437, 0.188, 3.4);
	const code = stage("code", 0.602, 0.095, 5.2);
	const spark = stage("spark", 0.57, 0.419, 5.7);
	const data = stage("data", 0.478, 0.671, 7.6);
	const send = stage("send", 0.939, 0.264, 8.7);

	connect([-0.02, top + 0.04, 0], trigger, [0.064, top + 0.04], [0.064, top]);
	connect(trigger, split, [0.364, top], [0.364, split[1]]);
	connect(split, code, [0.519, split[1]], [0.519, code[1]]);
	connect(code, send, [0.85, code[1]], [0.85, send[1]]);
	connect(send, [1.03, send[1], 9.6]);
	connect(split, spark, [0.49, split[1]], [0.49, 0.27], [spark[0], 0.27]);
	connect(spark, data, [spark[0], 0.57], [data[0], 0.57]);
	connect(spark, [1.02, 0.745, 10.2], [0.662, spark[1]], [0.662, 0.59], [0.944, 0.59], [0.944, 0.745]);
	connect(data, [1.02, 0.939, 12], [0.56, data[1]], [0.56, 0.836], [0.848, 0.836], [0.848, 0.939]);
	if (lowerGap > 50 * unit) {
		const done = stage("check", 0.228, bottom, 10.2);
		const elbow = Math.max(0.77, bottom - 0.075);
		connect(data, done, [data[0], elbow], [0.359, elbow], [0.359, bottom]);
		connect(done, [-0.02, 0.946, 12], [0.105, bottom], [0.105, 0.946]);
	} else {
		connect(data, [-0.02, 0.91, 12], [data[0], 0.91]);
	}
}

function mobile() {
	const trigger = stage("trigger", 0.15, 0.066, 1);
	const split = stage("branch", 0.438, 0.134, 3.4);
	const code = stage("code", 0.888, 0.061, 5.2);
	const spark = stage("spark", 0.35, 0.472, 7.6);
	const send = stage("send", 0.932, 0.585, 9.6);
	connect([-0.04, trigger[1], 0], trigger);
	connect(trigger, split, [0.29, trigger[1]], [0.29, split[1]]);
	connect(split, code, [0.59, split[1]], [0.59, code[1]]);
	connect(code, [1.05, 0.24, 7.6], [0.965, code[1]], [0.965, 0.24]);
	connect(split, spark, [0.5, split[1]], [0.5, spark[1]]);
	connect(spark, send, [spark[0], 0.529], [send[0], 0.529]);
	connect(send, [-0.04, 0.906, 12], [send[0], 0.882], [0.56, 0.882], [0.56, 0.906]);
}

// Short landscape screens put the headline on one line. Route around its right edge.
function landscape() {
	const split = stage("branch", 0.576, 0.09, 3.4);
	const spark = stage("spark", 0.576, 0.5, 5.7);
	const send = stage("send", 0.944, 0.285, 8.7);
	connect([-0.02, 0.052, 0], split, [0.532, 0.052], [0.532, split[1]]);
	connect(split, send, [0.868, split[1]], [0.868, send[1]]);
	connect(split, spark);
	connect(send, [1.03, send[1], 9.6]);
	connect(spark, [1.03, 0.66, 9.8], [0.749, spark[1]], [0.749, 0.66]);
	connect(spark, [-0.03, 0.931, 12], [spark[0], 0.851], [0.19, 0.851], [0.19, 0.931]);
}

function resize() {
	width = canvas.clientWidth;
	height = canvas.clientHeight;
	if (!width || !height) return;
	const ratio = Math.min(devicePixelRatio, 2, 2400 / Math.max(width, height));
	canvas.width = Math.round(width * ratio);
	canvas.height = Math.round(height * ratio);
	ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
	ctx.lineCap = ctx.lineJoin = "round";
	paths = [];
	nodes = [];
	const short = matchMedia("(orientation: landscape) and (max-height: 540px)").matches;
	const compact = width <= 760 && !short;
	unit = compact ? Math.min(0.8, width / 600) : Math.min(1.25, width / 1340, height / 710);
	if (short) landscape();
	else if (compact) mobile();
	else desktop();
	palette();
}

function palette() {
	jade = getComputedStyle(canvas).color;
	bg = getComputedStyle(canvas).getPropertyValue("--bg").trim();
	draw();
}

function signal({ path, line, length, start, end }) {
	ctx.strokeStyle = jade;
	ctx.globalAlpha = 0.28;
	ctx.lineWidth = 1;
	ctx.stroke(line);
	// Two packets per cycle. The first branch lights both outgoing paths.
	const t = elapsed(start) / (end - start);
	if (t > 1) return;
	const distance = length * t;
	const head = path.getPointAtLength(distance);
	const tail = path.getPointAtLength(Math.max(0, distance - 84 * unit));
	const trail = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
	trail.addColorStop(0, "transparent");
	trail.addColorStop(1, jade);
	ctx.globalAlpha = 0.94;
	ctx.strokeStyle = trail;
	ctx.lineWidth = 2 * unit;
	ctx.setLineDash([84 * unit, length + 1]);
	ctx.lineDashOffset = 84 * unit - distance;
	ctx.stroke(line);
	ctx.setLineDash([]);
	ctx.lineDashOffset = 0;
	ctx.save();
	ctx.shadowBlur = 10;
	ctx.fillStyle = ctx.shadowColor = jade;
	ctx.beginPath();
	ctx.arc(head.x, head.y, 2.65 * unit, 0, 2 * Math.PI);
	ctx.fill();
	ctx.restore();
}

function node([icon, x, y, arrival]) {
	const since = elapsed(arrival);
	const delta = Math.min(since, interval - since);
	const light = Math.exp(-delta * delta * 5);
	ctx.save();
	ctx.translate(x * width, y * height);
	ctx.scale(unit, unit);
	ctx.beginPath();
	ctx.roundRect(-22, -22, 44, 44, 8);
	ctx.fillStyle = bg;
	ctx.globalAlpha = 1;
	ctx.fill();
	ctx.fillStyle = ctx.strokeStyle = jade;
	ctx.globalAlpha = 0.05 + light * 0.12;
	ctx.fill();
	ctx.lineWidth = 1.2;
	ctx.globalAlpha = 0.32 + light * 0.59;
	ctx.shadowBlur = light * 14;
	ctx.shadowColor = jade;
	ctx.stroke();
	ctx.translate(-11, -11);
	ctx.scale(22 / 24, 22 / 24);
	ctx.lineWidth = 1.65;
	ctx.globalAlpha = 0.62 + 0.38 * light;
	ctx.stroke(glyphs[icon]);
	ctx.restore();
}

function draw() {
	if (!paths) return;
	ctx.clearRect(0, 0, width, height);
	for (const path of paths) signal(path);
	for (const item of nodes) node(item);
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
observer.observe(document.querySelector(".intro"));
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
