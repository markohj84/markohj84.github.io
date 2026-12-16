const $ = (id) => document.getElementById(id);
let en = false,
	cleanup;
function translate(isEn) {
	en = isEn;
	document.documentElement.lang = en ? "en" : "es";

	const words = {
		over: ["/ contacto", "/ contact"],
		hi: ["Hablemos", "Let’s talk"],
		lede: [
			"¿Tienes un proyecto en mente o buscas a alguien para tu equipo?",
			"Have a project in mind or looking for someone to join your team?",
		],
		msg: ["Escríbeme por WhatsApp", "Message me on WhatsApp"],
		place: ["San Pedro Cholula, Puebla, México", "San Pedro Cholula, Puebla, Mexico"],
	};
	for (let id of Object.keys(words)) $(id).textContent = words[id][+en];
	$("copy-address").title = en ? "Copy email address" : "Copiar correo";
	$("copy-address").setAttribute("aria-label", $("copy-address").title);
	$("reply").textContent = "";
	$("clock").title = en ? "Local time in Puebla" : "Hora local de Puebla";
}
$("copy-address").onclick = async () => {
	let ok = false;
	try {
		await navigator.clipboard.writeText($("inbox").textContent);
		ok = true;
	} catch {
		const range = document.createRange(),
			sel = getSelection();
		range.selectNodeContents($("inbox"));
		sel.removeAllRanges();
		sel.addRange(range);
		try {
			ok = document.execCommand("copy");
		} catch {}
		if (ok) sel.removeAllRanges();
	}
	$("reply").textContent = ok
		? en
			? "Email copied"
			: "Correo copiado"
		: en
			? "Select and copy the address"
			: "Selecciona y copia el correo";
	clearTimeout(cleanup);
	cleanup = setTimeout(() => ($("reply").textContent = ""), 2400);
};
const fmt = new Intl.DateTimeFormat("es-MX", {
	timeZone: "America/Mexico_City",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});
function tick() {
	$("clock").textContent = fmt.format(new Date());
}
tick();
setInterval(tick, 10000);

const sync = () => translate(document.documentElement.lang === "en");
sync();
document.addEventListener("portfolio:language", sync);
const observer = new IntersectionObserver(
	(entries) => {
		if (entries.some((e) => e.isIntersecting)) {
			observer.disconnect();
			import("./globe.js");
		}
	},
	{ rootMargin: "550px" },
);
observer.observe($("globe"));
