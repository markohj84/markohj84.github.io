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
export const pieces = [
	{
		slug: "las-cholulas",
		id: "galeria",
		title: "Las Cholulas",
		tag: { es: "Producto · UX/UI · IA", en: "Product · UX/UI · AI" },
		year: "2026",
		summary: {
			es: "Diseñé un directorio y un menú digital con IA para los negocios de Cholula.",
			en: "I designed a directory and an AI-powered menu for businesses in Cholula.",
		},
	},
	{
		slug: "sistema-diseno-buholegal",
		id: "galeria-buholegal",
		title: "Buholegal",
		tag: { es: "Sistema de diseño", en: "Design system" },
		year: "2022–2024",
		summary: {
			es: "Documenté los componentes y patrones que usa el equipo para diseñar el portal jurídico.",
			en: "I documented the components and patterns the team uses to design the legal portal.",
		},
	},
	{
		slug: "mi-seleccion-banorte",
		id: "galeria-mi-seleccion",
		title: "Mi Selección Banorte",
		tag: { es: "App · Patrocinio", en: "App · Sponsorship" },
		year: "2019–2022",
		summary: {
			es: "Diseñé la interfaz de la app de Banorte para seguir a la Selección Mexicana.",
			en: "I designed the Banorte app interface for fans following Mexico’s national team.",
		},
	},
	{
		slug: "propiedades-puebla",
		id: "galeria-2", // Preserve links to the old gallery's second page.
		title: "Propiedades Puebla",
		tag: { es: "Web · Inmobiliaria", en: "Web · Real estate" },
		year: "2024",
		summary: {
			es: "Diseñé y desarrollé un catálogo de propiedades con contacto directo al asesor.",
			en: "I designed and built a property catalog with direct access to an agent.",
		},
	},
	{
		slug: "landing-promociones-banorte",
		id: "galeria-landing",
		title: "Landing Banorte",
		tag: { es: "Web · Captación", en: "Web · Lead generation" },
		year: "2018",
		summary: {
			es: "Diseñé y maqueté la página de descarga de la app Promociones Banorte.",
			en: "I designed and built the download page for the Promociones Banorte app.",
		},
	},
	{
		slug: "material-publicitario-banorte",
		id: "galeria-campanas",
		title: "Campañas Banorte",
		tag: { es: "Dirección gráfica", en: "Art direction" },
		year: "2015–2025",
		summary: {
			es: "Creé un sistema de piezas para adaptar cada promoción a la app, el correo y las redes.",
			en: "I created a visual system for adapting each promotion to the app, email and social media.",
		},
	},
];

// Keep the index, detail navigation and return anchors in the same editorial order.
const order = [...features, ...pieces];
export const projectCases = [
	...order.map(({ slug, id }) => {
		const item = cases.find((c) => c.slug === slug);
		if (!item) throw new Error("La galería enlaza un caso inexistente: " + slug);
		return { ...item, anchor: id };
	}),
	...cases
		.filter((c) => !order.some((item) => item.slug === c.slug))
		.map((c) => ({ ...c, anchor: "proyectos" })),
];
