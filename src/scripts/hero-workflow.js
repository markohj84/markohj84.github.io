// Decorative workflow. Each pulse reaches a node as the next branch starts.
const canvas = document.querySelector("#workflow");
const ctx = canvas.getContext("2d");
const career = document.querySelector("#career-flow");
const careerCtx = career.getContext("2d");
const lastStage = document.querySelector(".career-list li:last-child");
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
const elapsed = (arrival) => (time + 3 * interval - arrival) % interval;
let width, height, unit, jade, bg, iconColors;
let nodes, paths, careerPaths;
let time = 2.04;
const visible = new Set();
let frame = 0;
let last = 0;

// Use rounded elbows, keeping the same radius and line weight on every aspect ratio.
function route(start, end, points, secondary = false) {
	const coords = points.map(([x, y]) => [x * width, y * height]);
	return trace(start, end, coords, secondary);
}
function trace(start, end, coords, secondary = true) {
	const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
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
	return { start, end, path, line: new Path2D(d), length: path.getTotalLength(), secondary };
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

// The quieter outer routes carry signals around the text and back into the main flow.
function branch(from, to, ...via) {
	paths.push(route(from[2], to[2], [from, ...via, to], true));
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
	branch(trigger, [0.39, -0.03, 3.2], [0.17, 0.032], [0.39, 0.032]);
	branch([0.022, -0.03, 1.2], [0.022, 0.76, 5.9]);
	branch([0.022, 0.76, 5.9], [-0.03, 0.83, 6.7], [0.022, 0.83]);
	branch([-0.02, 0.512, 2.5], spark, [0.388, 0.512], [0.388, 0.479], [spark[0], 0.479]);
	branch(split, [0.477, -0.02, 5.1], [0.437, 0.06], [0.477, 0.06]);
	branch(code, spark, [0.602, 0.32], [spark[0], 0.32]);
	branch([1.03, 0.075, 6.9], send, [send[0], 0.075]);
	branch(send, [1.03, 0.468, 10.4], [send[0], 0.468]);
	branch(send, [0.944, 0.745, 12.6], [0.939, 0.39], [0.978, 0.39], [0.978, 0.745]);
	servicesFlow(data, 0.405);
	if (lowerGap > 50 * unit) {
		const done = stage("check", 0.228, bottom, 10.2);
		branch([0.022, 0.76, 5.9], done, [0.022, bottom]);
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
	branch(trigger, [-0.045, 0.237, 3.8], [0.15, 0.173], [0.026, 0.173], [0.026, 0.237]);
	branch([0.375, -0.03, 2.2], split, [0.375, 0.085], [split[0], 0.085]);
	branch(split, [1.04, 0.175, 6.8], [split[0], 0.175]);
	branch(code, [0.97, 0.426, 8.2], [code[0], 0.339], [0.97, 0.339]);
	branch([0.97, 0.426, 8.2], send, [send[0], 0.426]);
	branch([-0.04, 0.472, 5.8], spark);
	branch(spark, [0.029, 0.906, 11.9], [spark[0], 0.504], [0.029, 0.504]);
	branch(send, [1.04, 0.716, 10.9], [send[0], 0.716]);
	const splitBelow = [0.765, 0.882, 10.8];
	connect(send, splitBelow, [send[0], 0.882]);
	connect(splitBelow, [-0.04, 0.906, 12], [0.56, 0.882], [0.56, 0.906]);
	servicesFlow(splitBelow, splitBelow[0]);
}

// Short landscape screens put the headline on one line. Route around its right edge.
function landscape() {
	const split = stage("branch", 0.576, 0.09, 3.4);
	const spark = stage("spark", 0.576, 0.5, 5.7);
	const send = stage("send", 0.944, 0.285, 8.7);
	connect([-0.02, 0.052, 0], split, [0.532, 0.052], [0.532, split[1]]);
	connect(split, send, [0.868, split[1]], [0.868, send[1]]);
	branch([0.292, -0.02, 1.4], split, [0.292, 0.09]);
	branch([0.02, -0.03, 0.8], [0.19, 0.931, 5.8], [0.02, 0.931]);
	branch(send, [1.03, 0.813, 11.7], [0.944, 0.813]);
	servicesFlow(spark, 0.53);
	connect(split, spark);
	connect(send, [1.03, send[1], 9.6]);
	connect(spark, [1.03, 0.66, 9.8], [0.749, spark[1]], [0.749, 0.66]);
	connect(spark, [-0.03, 0.931, 12], [spark[0], 0.851], [0.19, 0.851], [0.19, 0.931]);
}

// The canvas extends past the hero. Bend into the whitespace above the service artwork.
function servicesFlow(source, x) {
	const fromRight = x > 0.7;
	const gap = parseFloat(getComputedStyle(document.querySelector("#servicios")).marginTop) / height;
	const reach = (canvas.clientHeight - height) / height - gap;
	const turn = 1 - reach * 0.31;
	const fork = [x, turn, 11.8];
	const bend = fromRight ? 0.46 : 0.61;
	const out = 1 + gap + reach * 0.27;
	const exit = width <= 900 ? 0.91 : 0.765;
	if (source[0] === x) branch(source, fork);
	else branch(source, fork, [x, source[1]]);
	branch(fork, [exit, 1 + gap + reach, 16.3], [bend, turn], [bend, out], [exit, out]);
	if (fromRight) branch(fork, [1.03, 1, 14.4], [0.89, turn], [0.89, 1]);
	else branch(fork, [-0.03, out, 14.4], [0.22, turn], [0.22, out]);
}

// Follow the final career marker even when text wraps, fonts load or the language changes.
function careerFlow() {
	const bounds = career.parentElement.getBoundingClientRect();
	const item = lastStage.getBoundingClientRect();
	const dot = getComputedStyle(lastStage, "::after");
	const x = item.left - bounds.left + parseFloat(dot.left);
	const seam = bounds.bottom - item.top - parseFloat(dot.top);
	career.style.setProperty("--from-dot", seam + "px");
	fit(careerCtx);
	const compact = x < width * 0.2;
	const gap = parseFloat(getComputedStyle(career.parentElement.nextElementSibling).marginTop);
	const reach = career.clientHeight - seam - gap;
	const turn = seam - reach * 0.34;
	const fork = [width * (compact ? 0.46 : 0.55), turn];
	const exit = width * (width <= 680 ? 0.9 : 0.66);
	const out = seam + gap + reach * 0.24;
	careerPaths = [
		trace(0.2, 2.45, [[x, 0], [x, turn], fork]),
		trace(2.45, 5.65, [fork, [fork[0], out], [exit, out], [exit, career.clientHeight]]),
		trace(2.45, 5.8, [fork, [width * 0.84, turn], [width * 0.84, seam - 4], [width + 16, seam - 4]]),
	];
	if (!compact) {
		const y = turn - reach * 0.25;
		careerPaths.push(trace(1.2, 5.4, [[x, y], [width * 0.27, y], [width * 0.27, out], [-16, out]]));
	}
}

function fit(ctx) {
	const { canvas } = ctx;
	const w = canvas.clientWidth;
	const h = canvas.clientHeight;
	const ratio = Math.min(devicePixelRatio, 2, 2400 / Math.max(w, h));
	canvas.width = Math.round(w * ratio);
	canvas.height = Math.round(h * ratio);
	ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
	ctx.lineCap = ctx.lineJoin = "round";
}

function resize() {
	width = canvas.clientWidth;
	height = canvas.parentElement.clientHeight;
	if (!width || !height) return;
	fit(ctx);
	paths = [];
	nodes = [];
	const short = matchMedia("(orientation: landscape) and (max-height: 540px)").matches;
	const compact = width <= 760 && !short;
	unit = compact ? Math.min(0.8, width / 600) : Math.min(1.25, width / 1340, height / 710);
	if (short) landscape();
	else if (compact) mobile();
	else desktop();
	careerFlow();
	const styles = getComputedStyle(canvas);
	const token = (name) => styles.getPropertyValue(name).trim();
	jade = styles.color;
	bg = token("--bg");
	iconColors = {
		trigger: token("--accent-brand"),
		branch: token("--accent-team"),
		code: token("--accent-product"),
		data: token("--accent-team"),
		spark: jade,
		send: token("--accent-brand"),
		check: jade,
	};
	draw(true);
}

function signal(ctx, { path, line, length, start, end, secondary }) {
	ctx.strokeStyle = jade;
	ctx.globalAlpha = secondary ? 0.115 : 0.19;
	ctx.lineWidth = 1;
	ctx.stroke(line);

	// Continue drawing the tail after the head has entered the next node.
	const distance = length * elapsed(start) / (end - start);
	const trail = Math.min(length * 0.82, (secondary ? 128 : 178) * unit);
	const front = Math.min(length, distance);
	const back = Math.max(0, distance - trail);
	if (front <= back) return;
	const head = path.getPointAtLength(front);
	const tail = path.getPointAtLength(back);
	const glow = 1 - Math.max(0, distance - length) / trail;
	const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
	gradient.addColorStop(0, "transparent");
	gradient.addColorStop(0.7, jade);
	gradient.addColorStop(1, jade);
	ctx.save();
	ctx.setLineDash([front - back, length + 1]);
	ctx.lineDashOffset = -back;
	ctx.strokeStyle = gradient;
	ctx.lineWidth = (secondary ? 1.45 : 1.95) * Math.max(0.76, unit);
	ctx.globalAlpha = (secondary ? 0.58 : 0.9) * glow;
	ctx.shadowColor = jade;
	ctx.shadowBlur = 7 * unit;
	ctx.stroke(line);
	if (distance < length) {
		ctx.fillStyle = jade;
		ctx.beginPath();
		ctx.arc(head.x, head.y, (secondary ? 2.1 : 2.9) * Math.max(0.75, unit), 0, 2 * Math.PI);
		ctx.fill();
	}
	ctx.restore();
}

function node([icon, x, y, arrival]) {
	const accent = iconColors[icon];
	const since = elapsed(arrival);
	const delta = Math.min(since, interval - since);
	const light = Math.exp(-delta * delta * 5);
	ctx.save();
	ctx.translate(x * width, y * height);
	ctx.scale(unit * 0.89, unit * 0.89);
	ctx.beginPath();
	ctx.roundRect(-22, -22, 44, 44, 8);
	ctx.fillStyle = bg;
	ctx.globalAlpha = 1;
	ctx.fill();
	ctx.fillStyle = ctx.strokeStyle = accent;
	ctx.globalAlpha = 0.045 + light * 0.1;
	ctx.fill();
	ctx.lineWidth = 1.2;
	ctx.globalAlpha = 0.22 + light * 0.46;
	ctx.shadowBlur = light * 9;
	ctx.shadowColor = accent;
	ctx.stroke();
	ctx.translate(-11, -11);
	ctx.scale(22 / 24, 22 / 24);
	ctx.lineWidth = 1.65;
	ctx.globalAlpha = 0.62 + 0.34 * light;
	ctx.stroke(glyphs[icon]);
	ctx.restore();
}

function draw(all = false) {
	if (!paths) return;
	if (all || visible.has(canvas)) {
		ctx.clearRect(0, 0, width, canvas.clientHeight);
		for (const path of paths) signal(ctx, path);
		for (const item of nodes) node(item);
	}
	if (all || visible.has(career)) {
		careerCtx.clearRect(0, 0, width, career.clientHeight);
		for (const path of careerPaths) signal(careerCtx, path);
	}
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
	if (visible.size && !document.hidden && !motion.matches) frame = requestAnimationFrame(animate);
}

const observer = new ResizeObserver(resize);
observer.observe(canvas);
observer.observe(document.querySelector(".intro"));
observer.observe(document.querySelector("#headline"));
observer.observe(career.parentElement);
observer.observe(document.querySelector(".career-list"));
const visibility = new IntersectionObserver(
	(entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting) visible.add(entry.target);
			else visible.delete(entry.target);
		}
		syncMotion();
	},
	{ rootMargin: "-86px 0px 0px" },
);
visibility.observe(canvas);
visibility.observe(career);
motion.addEventListener("change", syncMotion);
document.addEventListener("visibilitychange", syncMotion);
