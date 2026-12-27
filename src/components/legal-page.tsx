import { PageShell } from "./page-shell";

export type LegalKind = "privacidad" | "terminos" | "dmca" | "contacto";

const copy: Record<LegalKind, { title: string; intro: string; sections: Array<{ title: string; paragraphs: string[] }> }> = {
  privacidad: { title: "Privacidad", intro: "TikDrop funciona sin cuentas y con la menor cantidad de datos posible.", sections: [
    { title: "Qué se procesa", paragraphs: ["Cuando pegas un enlace, el servidor valida la URL y consulta a proveedores externos para localizar formatos públicos. La dirección IP se utiliza para aplicar un límite de veinte solicitudes por minuto y reducir abusos.", "Los metadatos y enlaces temporales necesarios para la descarga se conservan durante noventa minutos. El historial de las últimas diez operaciones se almacena únicamente en tu navegador y puedes borrarlo desde la página principal."] },
    { title: "Cookies y publicidad", paragraphs: ["El banner de cookies guarda tu elección en almacenamiento local. Los dos espacios publicitarios están preparados, pero no cargan AdSense ni realizan solicitudes de anuncios hasta que exista un editor configurado y el consentimiento correspondiente.", "No vendemos un perfil de usuario ni pedimos contraseñas. Los proveedores externos tienen sus propias políticas; sus respuestas se procesan en el servidor y no se sustituyen por contenido inventado."] },
    { title: "Tus decisiones", paragraphs: ["Puedes borrar el historial local, rechazar cookies no esenciales y dejar de usar el servicio en cualquier momento. No envíes datos personales, contraseñas ni enlaces privados. Para una incidencia legal, utiliza la información de la página DMCA."] },
  ] },
  terminos: { title: "Términos de uso", intro: "Usa TikDrop solo para contenido público que tengas derecho o autorización para descargar.", sections: [
    { title: "Uso permitido", paragraphs: ["Puedes guardar tus propias publicaciones, contenido con licencia compatible y material para el que tengas permiso. Debes respetar los derechos de autor, la atribución, la privacidad y las condiciones de las plataformas y proveedores.", "No está permitido acceder a contenido privado, eludir controles de acceso o restricciones técnicas, retirar créditos, suplantar personas, distribuir malware o usar el servicio para crear un proxy abierto."] },
    { title: "Disponibilidad", paragraphs: ["TikDrop depende de proveedores externos que pueden cambiar, bloquear la automatización o dejar de responder. Un botón solo aparece cuando el proveedor devuelve un enlace válido. No garantizamos disponibilidad, calidad HD ni continuidad del servicio.", "Podemos limitar solicitudes, caducar enlaces y suspender el procesamiento para proteger el servicio. Los metadatos temporales no convierten a TikDrop en un archivo permanente."] },
    { title: "Responsabilidad", paragraphs: ["La titularidad del contenido permanece en sus creadores. Tú eres responsable de comprobar licencias y permisos antes de reutilizar o redistribuir una obra. TikDrop no está afiliado a TikTok ni a ByteDance."] },
  ] },
  dmca: { title: "DMCA y retirada de contenido", intro: "Respetamos los derechos de los titulares y las decisiones sobre la visibilidad de sus obras.", sections: [
    { title: "Antes de enviar una solicitud", paragraphs: ["Comprueba que eres el titular o que tienes autorización para actuar en su nombre. Identifica la publicación original con precisión y explica qué material quieres revisar. No envíes contraseñas, documentos innecesarios ni datos de terceros.", "TikDrop no aloja permanentemente los archivos. Los enlaces temporales caducan y no utilizamos el servicio para acceder a publicaciones privadas o protegidas."] },
    { title: "Canal de contacto", paragraphs: ["Todavía no hay un dominio público de producción confirmado para publicar una dirección de contacto estable. No inventamos un correo ni un formulario que no llegue a nadie. Cuando el dominio y el canal legal estén configurados, esta página deberá actualizarse con esa información verificable.", "Mientras tanto, puedes utilizar los mecanismos de denuncia de la plataforma que aloja la publicación original. TikDrop no puede retirar el contenido de TikTok ni modificar sus controles de visibilidad."] },
  ] },
  contacto: { title: "Contacto", intro: "No pedimos datos personales para usar el descargador.", sections: [
    { title: "Consultas sobre el servicio", paragraphs: ["La aplicación funciona sin registro y no ofrece soporte mediante contraseñas o cuentas. Si un proveedor no responde, espera y reintenta más tarde; no envíes enlaces privados ni credenciales.", "El canal público de contacto queda pendiente de confirmar el dominio de producción y una dirección administrada por el titular del proyecto. Preferimos dejarlo claro a publicar un correo ficticio que no pueda responder."] },
    { title: "Derechos y privacidad", paragraphs: ["Para una solicitud de retirada, consulta la página DMCA. Para conocer qué datos se procesan, consulta Privacidad. No adjuntas documentos sensibles para una consulta general."] },
  ] },
};

export function LegalPage({ kind }: { kind: LegalKind }) {
  const content = copy[kind];
  return <PageShell locale="es"><section className="page-hero"><span className="eyebrow">TikDrop</span><h1 className="page-title mt-5">{content.title}</h1><p className="page-intro">{content.intro}</p></section><article className="legal-copy">{content.sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</article></PageShell>;
}
