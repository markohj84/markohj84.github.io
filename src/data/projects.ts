import { cases, type Bi } from "./cases";

// Short captions for the home page, in the same order as the full case tour.
const covers: Record<string, { title?: Bi; area: Bi; summary: Bi }> = {
	"app-promociones-banorte": {
		title: { es: "Promociones Banorte", en: "Banorte Promotions" },
		area: { es: "App móvil", en: "Mobile app" },
		summary: {
			es: "Rediseñé la navegación y el catálogo de promociones de la app de Banorte.",
			en: "I redesigned navigation and the promotions catalog for the Banorte app.",
		},
	},
	buholegal: {
		area: { es: "Portal jurídico", en: "Legal portal" },
		summary: {
			es: "Adapté el portal para facilitar la búsqueda y la lectura desde el celular.",
			en: "I redesigned the portal to make searching and reading easier on mobile.",
		},
	},
	"ciudad-bienestar": {
		area: { es: "Gobierno", en: "Government" },
		summary: {
			es: "Diseñé el tablero para dar seguimiento a las solicitudes ciudadanas en Cancún.",
			en: "I designed the dashboard for tracking residents’ requests in Cancún.",
		},
	},
	"las-cholulas": {
		area: { es: "Producto e IA", en: "Product & AI" },
		summary: {
			es: "Reuní el menú digital, los pedidos y el programa de lealtad en una sola cuenta.",
			en: "I brought digital menus, orders and loyalty rewards together under one account.",
		},
	},
	"sistema-diseno-buholegal": {
		title: { es: "Sistema de diseño", en: "Design system" },
		area: { es: "Buholegal", en: "Buholegal" },
		summary: {
			es: "Documenté los componentes y patrones que dan consistencia al portal jurídico.",
			en: "I documented the components and patterns that give the legal portal a consistent look.",
		},
	},
	"mi-seleccion-banorte": {
		title: { es: "Mi Selección Banorte", en: "Mi Selección Banorte" },
		area: { es: "App deportiva", en: "Sports app" },
		summary: {
			es: "Diseñé la interfaz y la identidad visual de la app de patrocinio deportivo del banco.",
			en: "I designed the interface and visual identity for the bank’s sports sponsorship app.",
		},
	},
	"propiedades-puebla": {
		area: { es: "Web inmobiliaria", en: "Real estate" },
		summary: {
			es: "Creé el catálogo de propiedades con fichas y contacto directo con el asesor.",
			en: "I built a property catalog with listing details and a direct way to contact the agent.",
		},
	},
	"landing-promociones-banorte": {
		title: { es: "Landing de Banorte", en: "Banorte landing page" },
		area: { es: "Descarga de app", en: "App download" },
		summary: {
			es: "Diseñé la página que presenta los beneficios del programa y lleva a descargar la app.",
			en: "I designed a page that explains the rewards program and leads visitors to the app store.",
		},
	},
	"material-publicitario-banorte": {
		title: { es: "Campañas Banorte", en: "Banorte campaigns" },
		area: { es: "Diseño gráfico", en: "Graphic design" },
		summary: {
			es: "Creé piezas para difundir las promociones en la app, por correo y en redes sociales.",
			en: "I designed promotional graphics for the app, email and social media.",
		},
	},
};

export const caseTitle = (title: string) => title.replace(/^Caso de estudio: |^Case study: /, "");

const order = Object.keys(covers);
export const projectCases = [
	...order.map((slug) => {
		const item = cases.find((c) => c.slug === slug);
		if (!item) throw new Error("Falta el caso " + slug);
		return item;
	}),
	...cases.filter((c) => !order.includes(c.slug)),
];

export const firstCaseUrl = "/caso/" + projectCases[0].slug + "/";

export const previews = projectCases.map(({ slug, year, title, role, img }) => {
	const cover = covers[slug];
	return {
		slug,
		id: slug === "app-promociones-banorte" ? "banorte" : slug,
		image: cover ? "/assets/portfolio/" + slug + ".webp" : img,
		title: cover?.title ?? { es: caseTitle(title.es), en: caseTitle(title.en) },
		period: year.replace(" — ", "–"),
		area: cover?.area ?? role,
		summary: cover?.summary,
	};
});
