// Land outlines derived from Natural Earth, public domain. https://www.naturalearthdata.com/
import coordinates from "../data/land.json";
const $ = (id) => document.getElementById(id);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let visible = false;
const globe = $("globe"),
	g = globe.getContext("2d"),
	reset = $("reset"),
	D = Math.PI / 180,
	tau = 2 * Math.PI,
	lon0 = -77,
	lat0 = 14;
let seed = 8403;
function rnd() {
	seed = (seed * 16807) % 2147483647;
	return seed / 2147483647;
}
function vector(lon, lat) {
	let a = lon * D,
		b = lat * D,
		c = Math.cos(b);
	return [Math.sin(a) * c, Math.sin(b), Math.cos(a) * c];
}
const land = [],
	dust = [],
	sea = [],
	lines = [],
	homePoint = vector(-98.305, 19.06);
for (let i = 0; i < coordinates.length; i += 2)
	land.push([...vector(coordinates[i] / 100, coordinates[i + 1] / 100), rnd(), rnd()]);
for (let i = 0; i < 1650; i++) {
	let a = rnd() * tau,
		r = 1 + Math.pow(rnd(), 1.8) * 0.48;
	dust.push([Math.cos(a) * r, Math.sin(a) * r, rnd(), rnd(), r]);
}
for (let i = 0; i < 3900; i++) sea.push([...vector(rnd() * 360, Math.asin(rnd() * 2 - 1) / D), rnd()]);
for (let lat = -75; lat <= 75; lat += 15) {
	let line = [];
	for (let lon = -180; lon <= 180; lon += 2) line.push(vector(lon, lat));
	lines.push(line);
}
for (let lon = -180; lon < 180; lon += 15) {
	let line = [];
	for (let lat = -90; lat <= 90; lat += 2) line.push(vector(lon, lat));
	lines.push(line);
}
let W,
	H,
	R,
	X,
	Y,
	scale,
	light,
	lon = lon0,
	lat = lat0,
	active = null,
	moved = false,
	phase = 0,
	last = 0,
	frame = 0;
const arrow = reset.querySelector("svg").innerHTML;
function describe() {
	const en = document.documentElement.lang === "en";
	const t = en
		? "Earth with Cholula, Mexico marked. Use the arrow keys to rotate and Home to reset."
		: "Globo con Cholula, México marcada. Gira con las flechas y vuelve con Inicio.";
	globe.setAttribute("aria-label", t);
	reset.title = en ? "Return to Cholula" : "Volver a Cholula";
	const hint = moved ? reset.title : en ? "Drag to rotate" : "Arrastra para girar";
	$("hint").textContent = hint;
	reset.toggleAttribute("data-moved", moved);
	reset.querySelector("svg").innerHTML = moved
		? '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>'
		: arrow;
	reset.setAttribute("aria-label", moved ? hint : hint + ". " + reset.title);
}
function dot(x, y, r) {
	g.moveTo(x + r, y);
	g.arc(x, y, r, 0, tau);
}
function ring(x, y, r, c, w = 1) {
	g.strokeStyle = c;
	g.lineWidth = w;
	g.beginPath();
	dot(x, y, r);
	g.stroke();
}
function fill(x, y, r, c) {
	g.fillStyle = c;
	g.beginPath();
	dot(x, y, r);
	g.fill();
}
function halo(x, y, r, c) {
	let gr = g.createRadialGradient(x, y, 0, x, y, r);
	gr.addColorStop(0, c);
	gr.addColorStop(1, "transparent");
	fill(x, y, r, gr);
}
function paint() {
	if (!R) return;
	g.clearRect(0, 0, W, H);
	const sl = Math.sin(lon * D),
		cl = Math.cos(lon * D),
		sp = Math.sin(lat * D),
		cp = Math.cos(lat * D);
	function project(p) {
		let v = p[0] * sl + p[2] * cl;
		return [X + R * (p[0] * cl - p[2] * sl), Y - R * (p[1] * cp - v * sp), p[1] * sp + v * cp];
	}
	const jade = light ? "#08664e" : "#42e7bb",
		s = Math.min(1.65, Math.max(0.58, R / 248));
	const atm = g.createRadialGradient(X, Y, R * 0.9, X, Y, R * 1.19);
	atm.addColorStop(0, "transparent");
	atm.addColorStop(0.34, light ? "#1987671a" : "#16e6ac20");
	atm.addColorStop(0.48, light ? "#19876708" : "#16e6ac09");
	atm.addColorStop(1, "transparent");
	fill(X, Y, R * 1.19, atm);
	g.fillStyle = jade;
	for (let [x, y, a, b, r] of dust) {
		const dx = X + x * R,
			dy = Y + y * R;
		g.globalAlpha =
			(0.12 + 0.77 * b * b) *
			Math.min(1, (1.48 - r) * 2.8) *
			Math.min(1, Math.max(0, Math.min(dx, W - dx, dy, H - dy - 20) / 32));
		g.beginPath();
		dot(dx, dy, (0.3 + 0.87 * a * a) * s);
		g.fill();
	}
	g.globalAlpha = 1;
	let ocean = g.createRadialGradient(X + 0.24 * R, Y + 0.35 * R, 0.05 * R, X, Y, R);
	for (let [i, c] of light
		? [
				[0, "#f4f3ee"],
				[0.89, "#e3efe7"],
				[1, "#c6e0d5"],
			]
		: [
				[0, "#090f0d"],
				[0.66, "#0c1916"],
				[0.92, "#0d2822"],
				[0.991, "#104037"],
				[1, "#19604c"],
			])
		ocean.addColorStop(i, c);
	fill(X, Y, R, ocean);
	g.strokeStyle = light ? "#085f4b29" : "#61edc52b";
	g.lineWidth = 0.72 * s;
	g.beginPath();
	for (let l of lines) {
		let pen = false;
		for (let p of l) {
			let [x, y, z] = project(p);
			if (z < 0) {
				pen = false;
				continue;
			}
			if (!pen) g.moveTo(x, y);
			else g.lineTo(x, y);
			pen = true;
		}
	}
	g.stroke();
	g.fillStyle = light ? "#23675339" : "#5ee9c247";
	g.beginPath();
	for (let p of sea) {
		let [x, y, z] = project(p);
		if (z > 0.01) dot(x, y, (0.24 + p[3] * 0.56) * s);
	}
	g.fill();
	const shades = light
		? ["#83b5a2", "#539981", "#37836c", "#197359", "#0d644e", "#055442"]
		: ["#157461", "#209b81", "#26c49d", "#42e7bb", "#75f4d1", "#c7ffed"];
	const batches = shades.map(() => []);
	for (let p of land) {
		let v = p[0] * sl + p[2] * cl,
			z = p[1] * sp + v * cp;
		if (z <= 0) continue;
		let u = p[0] * cl - p[2] * sl,
			t = p[1] * cp - v * sp,
			x = X + R * u,
			y = Y - R * t;
		const l = 1.8 + 1.9 * t - 0.85 * u + 3.5 * (p[3] - 0.35) + 0.4 * Math.cos(8 * t + 5 * u);
		let index = Math.max(0, Math.min(5, Math.floor(l)));
		batches[index].push(x, y, (0.74 + 0.59 * p[4] + 0.24 * (index / 5)) * (0.67 + 0.33 * z) * s);
	}
	for (let i = 0; i < batches.length; i++) {
		let b = batches[i];
		g.fillStyle = shades[i];
		g.beginPath();
		for (let j = 0; j < b.length; j += 3) dot(b[j], b[j + 1], b[j + 2]);
		g.fill();
	}
	ring(X, Y, R, light ? "#09664966" : "#6bf6c77d", 0.9 * s);
	let [x, y, z] = project(homePoint);
	if (z > 0.045) {
		const q = Math.max(0.7, s),
			font = Math.max(11, 13 * s),
			name = "Cholula, MX";
		g.font = "500 " + font + 'px "JetBrains Mono",monospace';
		let tw = g.measureText(name).width,
			pad = 9 * q,
			bw = tw + 2 * pad,
			bh = font + 12 * q;
		const left = x > X - 0.79 * R,
			sign = left ? -1 : 1,
			down = y < Y + 0.52 * R ? 1 : -1;
		let by = Math.min(H - 38 - bh / 2, Math.max(bh / 2 + 3, y + down * R * 0.234));
		let bx = Math.max(3, Math.min(W - bw - 3, x + sign * R * 0.37 - (left ? bw : 0)));
		let end = left ? bx + bw : bx;
		g.beginPath();
		g.moveTo(x, y);
		g.lineTo(x + sign * Math.min(Math.abs(end - x) * 0.75, Math.abs(by - y)), by);
		g.lineTo(end, by);
		g.strokeStyle = light ? "#085f4b" : "#a6ffe5";
		g.lineWidth = 1;
		g.stroke();
		g.beginPath();
		g.roundRect(bx, by - bh / 2, bw, bh, 4);
		g.fillStyle = light ? "#f4f3ee" : "#0b1915";
		g.fill();
		g.strokeStyle = light ? "#08664e77" : "#66edc777";
		g.stroke();
		g.fillStyle = light ? "#054334" : "#d6fff2";
		g.textBaseline = "middle";
		g.fillText(name, bx + pad, by + 0.5);
		halo(x, y, 28 * q, light ? "#11e1a5dd" : "#26ffc0ec");
		ring(x, y, 13 * q, jade, 1.15);
		fill(x, y, 7 * q, "#065240");
		fill(x, y, 4.8 * q, "#f7fff9");
	}
}
function renderField() {
	W = globe.clientWidth;
	H = globe.clientHeight;
	scale = Math.min(2.5, Math.max(2, devicePixelRatio));
	globe.width = Math.round(W * scale);
	globe.height = Math.round(H * scale);
	g.setTransform(scale, 0, 0, scale, 0, 0);
	light = document.documentElement.dataset.theme === "light";
	const compact = matchMedia("(max-width:680px)").matches;
	X = W * 0.5;
	Y = (H - (compact ? 27 : 33)) * 0.5;
	R = Math.min(W * 0.424, Y * (compact ? 0.925 : 0.89));
	paint();
}
function loop(time) {
	frame = 0;
	if (motion.matches && !active && !moved) {
		phase = 0;
		lon = lon0;
		lat = lat0;
		paint();
		return;
	}
	if (document.hidden || active || moved) return;
	if (time - last > 40) {
		phase += Math.min(64, time - last) * 0.00041;
		last = time;
		lon = lon0 + 6 * Math.sin(phase);
		paint();
	}
	frame = requestAnimationFrame(loop);
}
function animate() {
	if (frame) cancelAnimationFrame(frame);
	frame = 0;
	if (!motion.matches && !moved && !active && !document.hidden && visible)
		frame = requestAnimationFrame(loop);
}
function restore() {
	active = null;
	moved = false;
	phase = 0;
	lon = lon0;
	lat = lat0;
	describe();
	paint();
	animate();
}
function rotate(a, b) {
	lon = ((((a + 180) % 360) + 360) % 360) - 180;
	lat = Math.max(-78, Math.min(78, b));
	if (!moved) {
		moved = true;
		describe();
		animate();
	}
	paint();
}
globe.onpointerdown = (e) => {
	if (!e.isPrimary || e.button !== 0) return;
	globe.setPointerCapture(e.pointerId);
	active = { id: e.pointerId, x: e.clientX, y: e.clientY, a: lon, b: lat };
	animate();
};
globe.onpointermove = (e) => {
	if (!active || e.pointerId !== active.id) return;
	let dx = e.clientX - active.x,
		dy = e.clientY - active.y;
	if (Math.abs(dx) + Math.abs(dy) > 2) rotate(active.a - (dx / R) * 72, active.b + (dy / R) * 55);
};
globe.onlostpointercapture =
	globe.onpointercancel =
	globe.onpointerup =
		(e) => {
			if (active && active.id === e.pointerId) {
				active = null;
				animate();
			}
		};
globe.onkeydown = (e) => {
	let d = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
	if (d) {
		e.preventDefault();
		rotate(lon + d[0], lat + d[1]);
	} else if (e.key === "Home") {
		e.preventDefault();
		restore();
	}
};
reset.onclick = () => {
	if (moved) {
		restore();
		return;
	}
	globe.focus({ preventScroll: true });
	rotate(lon - 22, lat);
};
document.addEventListener("portfolio:language", describe);
document.addEventListener("portfolio:theme", renderField);
new IntersectionObserver(([entry]) => {
	visible = entry.isIntersecting;
	animate();
}).observe(globe);
motion.addEventListener("change", () => {
	if (!moved && !active) restore();
	else animate();
});
document.addEventListener("visibilitychange", animate);
describe();
new ResizeObserver(renderField).observe(globe);
renderField();
document.fonts.ready.then(renderField);
animate();
