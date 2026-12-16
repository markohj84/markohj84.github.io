const $ = (id) => document.getElementById(id),
	$$ = (s) => [...document.querySelectorAll(s)],
	root = "/caso/";
const steps = [
	[
		"IEU",
		"2012–2014",
		"/assets/portfolio/ieU.webp",
		"",
		[
			"Diseñador multimedia",
			"Educación|en línea",
			"Diseñé y animé contenidos para la universidad en línea del Instituto de Estudios Universitarios. Ahí aprendí a explicar ideas con imágenes y movimiento.",
			"Descargar CV",
			"Claqueta de animación, ilustración conceptual",
		],
		[
			"Multimedia designer",
			"Online|learning",
			"I designed and animated learning materials for IEU’s online university. That’s where I learned to explain ideas through images and motion.",
			"Download CV",
			"Animation clapperboard, concept illustration",
		],
	],
	[
		"Apps World",
		"2015–2025",
		"/assets/portfolio/banorte.webp",
		"app-promociones-banorte",
		[
			"Diseñador gráfico y UX/UI",
			"Promociones|Banorte",
			"Pasé de diseñar campañas para el programa de lealtad a rediseñar la navegación y el catálogo de promociones de la app.",
			"Ver caso",
			"Pantalla y materiales de Promociones Banorte",
		],
		[
			"Graphic and UX/UI designer",
			"Promociones|Banorte",
			"I moved from designing campaigns for the loyalty program to redesigning the way people navigate the app and browse offers.",
			"View case",
			"Promociones Banorte app and campaign",
		],
	],
	[
		"Buholegal",
		"2018–2024",
		"/assets/portfolio/buho.webp",
		"buholegal",
		[
			"Diseñador web y UX/UI",
			"Portal|Buholegal",
			"Lideré el diseño y la maquetación del portal jurídico. Adapté la búsqueda y la lectura de documentos a pantallas móviles.",
			"Ver caso",
			"Caso de diseño del portal jurídico Buholegal",
		],
		[
			"Web and UX/UI designer",
			"Buholegal|portal",
			"I led the website design and frontend layout, adapting legal search and document reading to mobile screens.",
			"View case",
			"Buholegal legal portal case study",
		],
	],
	[
		"Grupo Móvil México",
		"2025–2026",
		"/assets/cb/dashboard-w.webp",
		"ciudad-bienestar",
		[
			"Diseñador UX/UI",
			"Ciudad|Bienestar",
			"Diseñé el tablero que usa el equipo de atención ciudadana de Cancún para dar seguimiento a las solicitudes. En Figma creé componentes reutilizables para el sistema.",
			"Ver caso",
			"Tablero de atención ciudadana de Cancún",
		],
		[
			"UX/UI designer",
			"Ciudad|Bienestar",
			"I designed the dashboard Cancún’s civic services team uses to track residents’ requests. I built reusable components for the system in Figma.",
			"View case",
			"Civic services dashboard in Cancún",
		],
	],
	[
		"3dev",
		"Proyectos propios",
		"/assets/portfolio/cholulas.webp",
		"las-cholulas",
		[
			"Diseño de producto · Frontend · IA",
			"Las|Cholulas",
			"Diseñé un directorio y un menú digital con IA para los negocios de Cholula. En 3dev también desarrollé Quetzal, un asistente para WhatsApp.",
			"Ver Las Cholulas",
			"Directorio Las Cholulas en computadora y teléfono",
		],
		[
			"Product design · Frontend · AI",
			"Las|Cholulas",
			"I designed a directory and an AI-powered menu for businesses in Cholula. At 3dev I also built Quetzal, a WhatsApp assistant.",
			"View Las Cholulas",
			"Las Cholulas directory on desktop and mobile",
		],
	],
];
let idx = 3,
	lang = 0;
const text = (a, b) => (lang ? b : a),
	reduced = matchMedia("(prefers-reduced-motion: reduce)");
const photo = $("photo"),
	viewer = $("viewer"),
	line = $("timeline");
const tabs = steps.map((s, i) => {
	let b = document.createElement("button");
	b.className = "stop";
	b.id = "stop" + i;
	b.setAttribute("role", "tab");
	b.setAttribute("aria-controls", "stage");
	b.addEventListener("click", () => select(i));
	b.onkeydown = (e) => {
		let to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 4 }[e.key];
		if (to !== undefined) {
			e.preventDefault();
			select(to);
			tabs[idx].focus({ preventScroll: true });
		}
	};
	$("stops").append(b);
	return b;
});
for (let group of $$(".arrows"))
	for (let d of [-1, 1]) {
		let b = document.createElement("button");
		b.className = "round";
		b.dataset.d = d;
		b.innerHTML =
			'<svg viewBox="0 0 24 24" style="transform:scaleX(' +
			d +
			')"><path d="M3 12h17M13 5l7 7-7 7"/></svg>';
		b.onclick = () => select(idx + d);
		group.append(b);
	}
function select(num, initial = false) {
	const old = idx;
	idx = (num + 5) % 5;
	const s = steps[idx],
		v = s[4 + lang],
		date = idx === 4 ? text("Proyectos propios", "Independent work") : s[1];
	tabs.forEach((b, i) => {
		b.setAttribute("aria-selected", i === idx);
		b.classList.toggle("done", i < idx);
		b.tabIndex = i === idx ? 0 : -1;
	});
	line.style.setProperty("--pos", idx * 20 + "%");
	line.style.setProperty("--mc", idx * 25 + "%");
	line.style.setProperty("--mp", 10 + idx * 20 + "%");
	$("stage").setAttribute("aria-labelledby", "stop" + idx);
	$("mwhen").textContent = s[0] + " · " + date;
	$("counter").textContent = "0" + (idx + 1) + " / 05";
	$("role").textContent = v[0];
	$("name").innerHTML = v[1].replace("|", "<br> ") + '<span class="dot">.</span>';
	$("desc").textContent = v[2];
	const c = $("cta");
	c.firstElementChild.textContent = v[3];
	c.href = idx ? root + s[3] + "/" : $("download").href;
	if (idx) c.removeAttribute("download");
	else c.download = "CV_Marco_Hernandez.pdf";
	$("note").style.display = idx ? "none" : "block";
	$("note").textContent = text("Ilustración conceptual", "Concept illustration");
	$("img").classList.toggle("fit", idx === 1 || idx === 2);
	for (let id of ["img", "large"]) {
		$(id).src = s[2];
		$(id).alt = v[4];
	}
	$("caption").textContent =
		s[0] +
		" · " +
		v[1].replace("|", " ") +
		(idx ? "" : text(" · Ilustración conceptual", " · Concept illustration"));
	photo.setAttribute(
		"aria-label",
		text("Ampliar imagen de ", "Enlarge image of ") + v[1].replace("|", " "),
	);
	if (!initial && idx !== old && !reduced.matches) {
		for (let el of [$("img"), $("copy"), $("large")]) {
			el.getAnimations().forEach((a) => a.cancel());
			let k = el === $("copy");
			el.animate(
				[
					{
						opacity: 0.18,
						transform: k
							? "translateY(7px)"
							: "translateX(" + (idx > old ? 16 : -16) + "px) scale(1.01)",
					},
					{ opacity: 1, transform: "none" },
				],
				{ duration: k ? 240 : 320, easing: "cubic-bezier(.22,1,.36,1)" },
			);
		}
	}
}
function setLang(l) {
	lang = l;
	document.documentElement.lang = text("es", "en");
	$("title").innerHTML = text("Trayectoria <span>profesional.</span>", "Career <span>journey.</span>");
	$("close").setAttribute("aria-label", text("Cerrar", "Close"));
	$("stops").setAttribute("aria-label", text("Trayectoria", "Career"));
	$("viewer").setAttribute("aria-label", text("Imagen ampliada", "Project image"));
	for (let [id, a, b] of [
		["dtext", "Descargar CV", "Download CV"],
		["prompt", "Elige una etapa", "Select a role"],
	])
		$(id).textContent = text(a, b);
	$("download").setAttribute(
		"aria-label",
		text("Descargar CV en español", "Download résumé in Spanish"),
	);
	for (let b of $$(".arrows button"))
		b.setAttribute(
			"aria-label",
			b.dataset.d === "1"
				? text("Etapa siguiente", "Next role")
				: text("Etapa anterior", "Previous role"),
		);
	tabs.forEach((b, i) => {
		let s = steps[i],
			d = i === 4 ? text("Proyectos propios", "Independent work") : s[1];
		b.innerHTML =
			'<span class="date">' +
			d +
			'</span><span class="company">' +
			s[0] +
			'</span><span class="mobdate">' +
			(i === 4 ? "3dev" : d.slice(0, 4)) +
			"</span>";
		b.setAttribute("aria-label", s[0] + ", " + d);
	});
	select(idx, true);
}
let swipe = false;
photo.onclick = (e) => {
	if (!swipe || !e.detail) viewer.showModal();
	swipe = false;
};
$("close").onclick = () => viewer.close();
viewer.onclick = (e) => {
	if (e.target === viewer) viewer.close();
};
document.addEventListener("keydown", (e) => {
	if (!viewer.open && !document.getElementById("experiencia").contains(e.target)) return;
	if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
	if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
		e.preventDefault();
		select(idx + (e.key === "ArrowRight" ? 1 : -1));
	}
});
for (let el of [photo, $("large")]) {
	let start = null;
	el.style.touchAction = "pan-y pinch-zoom";
	el.onpointerdown = (e) => {
		if (!e.isPrimary) return;
		start = [e.clientX, e.clientY];
		swipe = false;
		el.setPointerCapture(e.pointerId);
	};
	el.onpointercancel = () => (start = null);
	el.onpointerup = (e) => {
		if (!start) return;
		let x = e.clientX - start[0],
			y = e.clientY - start[1];
		start = null;
		if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.25) {
			swipe = true;
			select(idx + (x < 0 ? 1 : -1));
		}
	};
}
let drag = null,
	lastDrag = 0;
line.addEventListener("pointerdown", (e) => {
	if (e.isPrimary && e.button === 0) drag = e.clientX;
});
line.addEventListener("pointermove", (e) => {
	if (drag === null || (Math.abs(e.clientX - drag) < 6 && !line.hasPointerCapture(e.pointerId))) return;
	line.setPointerCapture(e.pointerId);
	let r = line.getBoundingClientRect(),
		i = Math.max(0, Math.min(4, Math.floor(((e.clientX - r.left) / r.width) * 5)));
	if (i !== idx) select(i);
	lastDrag = Date.now();
});
line.addEventListener(
	"click",
	(e) => {
		if (Date.now() - lastDrag < 120 && e.detail) {
			e.stopPropagation();
			e.preventDefault();
		}
	},
	true,
);
for (let type of ["pointerup", "pointercancel"]) document.addEventListener(type, () => (drag = null));
function sync() {
	setLang(document.documentElement.lang === "en" ? 1 : 0);
}
document.addEventListener("portfolio:language", sync);
sync();
