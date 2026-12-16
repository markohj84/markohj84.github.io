import { cases } from "./cases";

export const features = [
	{
		slug: "app-promociones-banorte",
		id: "banorte",
		label: "Banorte",
		area: { es: "Banca · App móvil", en: "Banking · Mobile app" },
		period: "2015–2025",
		first: { es: "Promociones", en: "Promotions" },
		second: "Banorte",
		summary: {
			es: "Rediseñé la navegación y el catálogo de promociones de la app de Banorte.",
			en: "I redesigned navigation and the promotions catalog for the Banorte app.",
		},
	},
	{
		slug: "buholegal",
		id: "buholegal",
		label: "Buholegal",
		area: { es: "Legaltech · UX/UI web", en: "Legaltech · Web UX/UI" },
		period: "2018–2024",
		first: { es: "Portal", en: "Portal" },
		second: "Buholegal",
		summary: {
			es: "Rediseñé el portal jurídico para facilitar la búsqueda y la lectura desde el celular.",
			en: "I redesigned the legal portal to make searching and reading easier on mobile.",
		},
	},
	{
		slug: "ciudad-bienestar",
		id: "ciudad-bienestar",
		label: "Ciudad Bienestar",
		area: { es: "Gobierno · UX/UI", en: "Government · UX/UI" },
		period: "2025–2026",
		first: { es: "Ciudad", en: "Ciudad" },
		second: "Bienestar",
		summary: {
			es: "Diseñé el tablero para dar seguimiento a las solicitudes ciudadanas en Cancún.",
			en: "I designed the dashboard for tracking residents’ requests in Cancún.",
		},
	},
];

export const caseTitle = (title: string) => title.replace(/^Caso de estudio: |^Case study: /, "");

// Start the project tour on Banorte and keep the three featured cases together.
const order = [
	...features.map(({ slug }) => slug),
	"las-cholulas",
	"sistema-diseno-buholegal",
	"mi-seleccion-banorte",
	"propiedades-puebla",
	"landing-promociones-banorte",
	"material-publicitario-banorte",
];
export const projectCases = [
	...order.map((slug) => {
		const item = cases.find((c) => c.slug === slug);
		if (!item) throw new Error("Falta el caso " + slug);
		return item;
	}),
	...cases.filter((c) => !order.includes(c.slug)),
];

export const firstCaseUrl = "/caso/" + projectCases[0].slug + "/";
