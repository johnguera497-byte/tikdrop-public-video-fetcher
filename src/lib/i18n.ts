export const LOCALES = ["es", "en", "pt", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return LOCALES.includes(value as Locale);
}

export interface Ui {
  navDownload: string;
  navAudio: string;
  navStories: string;
  navProfile: string;
  navBlog: string;
  language: string;
  eyebrow: string;
  inputLabel: string;
  inputPlaceholder: string;
  paste: string;
  pasting: string;
  download: string;
  resolving: string;
  video: string;
  audio: string;
  images: string;
  publicOnly: string;
  rights: string;
  noAffiliation: string;
  history: string;
  clear: string;
  emptyHistory: string;
  reopen: string;
  downloadAnother: string;
  retry: string;
  hd: string;
  normal: string;
  mp3: string;
  photo: string;
  downloaded: string;
  downloadError: string;
  shareSave: string;
  preparing: string;
  duration: string;
  by: string;
  profileLabel: string;
  profilePlaceholder: string;
  profileButton: string;
  profileLoading: string;
  profileEmpty: string;
  useLink: string;
  cookieText: string;
  accept: string;
  reject: string;
  privacy: string;
  terms: string;
  dmca: string;
  contact: string;
  footerNote: string;
  notFound: string;
  backHome: string;
  errorInvalidUrl: string;
  errorInvalidKind: string;
  errorRate: string;
  errorNotFound: string;
  errorProviders: string;
  errorGeneric: string;
  clipboardError: string;
  adLabel: string;
}

const es: Ui = {
  navDownload: "Descargar", navAudio: "Audio", navStories: "Historias", navProfile: "Perfil", navBlog: "Blog", language: "Idioma",
  eyebrow: "Descarga pública, clara y sin registro", inputLabel: "Enlace público de TikTok", inputPlaceholder: "https://www.tiktok.com/@usuario/video/…",
  paste: "Pegar", pasting: "Pegando…", download: "Descargar", resolving: "Buscando formatos…", video: "Video", audio: "Audio", images: "Fotos",
  publicOnly: "Solo contenido público que tengas derecho a descargar.", rights: "El contenido y sus derechos pertenecen a sus creadores. Respeta la atribución y la licencia.",
  noAffiliation: "TikDrop no está afiliado a TikTok ni a ByteDance. No alojamos archivos de forma permanente.", history: "Tu historial reciente", clear: "Borrar historial",
  emptyHistory: "Tus últimas descargas aparecerán aquí, solo en este dispositivo.", reopen: "Reabrir", downloadAnother: "Descargar otro", retry: "Reintentar",
  hd: "MP4 · HD", normal: "MP4 · Normal", mp3: "MP3 · Audio", photo: "Foto", downloaded: "Descargado", downloadError: "No se pudo descargar. Reintenta.",
  shareSave: "Compartir / guardar", preparing: "Preparando…", duration: "Duración", by: "Por", profileLabel: "Usuario público de TikTok", profilePlaceholder: "usuario, sin @",
  profileButton: "Ver publicaciones", profileLoading: "Cargando perfil…", profileEmpty: "No hay publicaciones públicas para mostrar.", useLink: "Usar este enlace",
  cookieText: "Usamos almacenamiento local para recordar tu idioma, historial y elección de cookies. No activamos publicidad sin tu consentimiento.", accept: "Aceptar", reject: "Rechazar",
  privacy: "Privacidad", terms: "Términos", dmca: "DMCA", contact: "Contacto", footerNote: "Descarga con permiso. Crea con respeto.", notFound: "Esta página no existe", backHome: "Volver al inicio",
  errorInvalidUrl: "Ese enlace no es una URL pública válida de TikTok.", errorInvalidKind: "El formato solicitado no es válido.", errorRate: "Demasiadas solicitudes. Espera un minuto y vuelve a intentarlo.",
  errorNotFound: "No encontramos ese contenido público o el formato pedido.", errorProviders: "Los proveedores no respondieron. Puede ser una limitación temporal; inténtalo más tarde.", errorGeneric: "No pudimos completar la solicitud.", clipboardError: "No pudimos leer el portapapeles. Pega el enlace manualmente.", adLabel: "Espacio publicitario reservado",
};

const en: Ui = {
  navDownload: "Download", navAudio: "Audio", navStories: "Stories", navProfile: "Profile", navBlog: "Blog", language: "Language",
  eyebrow: "Public downloads, clear and account-free", inputLabel: "Public TikTok link", inputPlaceholder: "https://www.tiktok.com/@user/video/…",
  paste: "Paste", pasting: "Pasting…", download: "Download", resolving: "Finding formats…", video: "Video", audio: "Audio", images: "Photos",
  publicOnly: "Only public content you have the right to download.", rights: "Content and rights belong to their creators. Respect attribution and licensing.",
  noAffiliation: "TikDrop is not affiliated with TikTok or ByteDance. We do not host files permanently.", history: "Your recent history", clear: "Clear history",
  emptyHistory: "Your recent downloads will appear here, only on this device.", reopen: "Reopen", downloadAnother: "Download another", retry: "Retry",
  hd: "MP4 · HD", normal: "MP4 · Normal", mp3: "MP3 · Audio", photo: "Photo", downloaded: "Downloaded", downloadError: "Download failed. Try again.",
  shareSave: "Share / save", preparing: "Preparing…", duration: "Duration", by: "By", profileLabel: "Public TikTok username", profilePlaceholder: "username, without @",
  profileButton: "View posts", profileLoading: "Loading profile…", profileEmpty: "No public posts to show.", useLink: "Use this link",
  cookieText: "We use local storage to remember your language, history and cookie choice. Advertising stays off without your consent.", accept: "Accept", reject: "Reject",
  privacy: "Privacy", terms: "Terms", dmca: "DMCA", contact: "Contact", footerNote: "Download with permission. Create with respect.", notFound: "This page does not exist", backHome: "Back home",
  errorInvalidUrl: "That is not a valid public TikTok URL.", errorInvalidKind: "The requested format is not valid.", errorRate: "Too many requests. Wait a minute and try again.",
  errorNotFound: "We could not find that public content or requested format.", errorProviders: "Providers did not respond. This may be temporary; try again later.", errorGeneric: "We could not complete the request.", clipboardError: "We could not read your clipboard. Paste the link manually.", adLabel: "Reserved advertising space",
};

const pt: Ui = {
  navDownload: "Baixar", navAudio: "Áudio", navStories: "Stories", navProfile: "Perfil", navBlog: "Blog", language: "Idioma",
  eyebrow: "Download público, claro e sem cadastro", inputLabel: "Link público do TikTok", inputPlaceholder: "https://www.tiktok.com/@usuario/video/…",
  paste: "Colar", pasting: "Colando…", download: "Baixar", resolving: "Procurando formatos…", video: "Vídeo", audio: "Áudio", images: "Fotos",
  publicOnly: "Somente conteúdo público que você tem direito de baixar.", rights: "O conteúdo e seus direitos pertencem aos criadores. Respeite atribuição e licença.",
  noAffiliation: "TikDrop não é afiliado ao TikTok nem à ByteDance. Não hospedamos arquivos permanentemente.", history: "Seu histórico recente", clear: "Limpar histórico",
  emptyHistory: "Seus downloads recentes aparecerão aqui, somente neste dispositivo.", reopen: "Reabrir", downloadAnother: "Baixar outro", retry: "Tentar novamente",
  hd: "MP4 · HD", normal: "MP4 · Normal", mp3: "MP3 · Áudio", photo: "Foto", downloaded: "Baixado", downloadError: "Falha no download. Tente novamente.",
  shareSave: "Compartilhar / salvar", preparing: "Preparando…", duration: "Duração", by: "Por", profileLabel: "Usuário público do TikTok", profilePlaceholder: "usuario, sem @",
  profileButton: "Ver publicações", profileLoading: "Carregando perfil…", profileEmpty: "Não há publicações públicas para mostrar.", useLink: "Usar este link",
  cookieText: "Usamos armazenamento local para lembrar idioma, histórico e escolha de cookies. Publicidade não é ativada sem consentimento.", accept: "Aceitar", reject: "Recusar",
  privacy: "Privacidade", terms: "Termos", dmca: "DMCA", contact: "Contato", footerNote: "Baixe com permissão. Crie com respeito.", notFound: "Esta página não existe", backHome: "Voltar ao início",
  errorInvalidUrl: "Esse não é um link público válido do TikTok.", errorInvalidKind: "O formato solicitado não é válido.", errorRate: "Muitas solicitações. Aguarde um minuto e tente novamente.",
  errorNotFound: "Não encontramos esse conteúdo público ou formato.", errorProviders: "Os provedores não responderam. Pode ser temporário; tente mais tarde.", errorGeneric: "Não foi possível concluir a solicitação.", clipboardError: "Não foi possível ler a área de transferência. Cole o link manualmente.", adLabel: "Espaço publicitário reservado",
};

const fr: Ui = {
  navDownload: "Télécharger", navAudio: "Audio", navStories: "Stories", navProfile: "Profil", navBlog: "Blog", language: "Langue",
  eyebrow: "Téléchargement public, clair et sans compte", inputLabel: "Lien TikTok public", inputPlaceholder: "https://www.tiktok.com/@utilisateur/video/…",
  paste: "Coller", pasting: "Collage…", download: "Télécharger", resolving: "Recherche des formats…", video: "Vidéo", audio: "Audio", images: "Photos",
  publicOnly: "Uniquement le contenu public que vous avez le droit de télécharger.", rights: "Le contenu et ses droits appartiennent aux créateurs. Respectez l’attribution et la licence.",
  noAffiliation: "TikDrop n’est affilié ni à TikTok ni à ByteDance. Nous n’hébergeons pas les fichiers durablement.", history: "Votre historique récent", clear: "Effacer l’historique",
  emptyHistory: "Vos téléchargements récents apparaîtront ici, sur cet appareil uniquement.", reopen: "Rouvrir", downloadAnother: "Télécharger un autre", retry: "Réessayer",
  hd: "MP4 · HD", normal: "MP4 · Normal", mp3: "MP3 · Audio", photo: "Photo", downloaded: "Téléchargé", downloadError: "Échec du téléchargement. Réessayez.",
  shareSave: "Partager / enregistrer", preparing: "Préparation…", duration: "Durée", by: "Par", profileLabel: "Nom d’utilisateur TikTok public", profilePlaceholder: "utilisateur, sans @",
  profileButton: "Voir les publications", profileLoading: "Chargement du profil…", profileEmpty: "Aucune publication publique à afficher.", useLink: "Utiliser ce lien",
  cookieText: "Le stockage local mémorise la langue, l’historique et votre choix de cookies. La publicité reste désactivée sans consentement.", accept: "Accepter", reject: "Refuser",
  privacy: "Confidentialité", terms: "Conditions", dmca: "DMCA", contact: "Contact", footerNote: "Téléchargez avec permission. Créez avec respect.", notFound: "Cette page n’existe pas", backHome: "Retour à l’accueil",
  errorInvalidUrl: "Ce lien n’est pas une URL TikTok publique valide.", errorInvalidKind: "Le format demandé n’est pas valide.", errorRate: "Trop de requêtes. Attendez une minute et réessayez.",
  errorNotFound: "Contenu public ou format demandé introuvable.", errorProviders: "Les fournisseurs n’ont pas répondu. Réessayez plus tard.", errorGeneric: "Impossible de terminer la requête.", clipboardError: "Impossible de lire le presse-papiers. Collez le lien manuellement.", adLabel: "Espace publicitaire réservé",
};

export const UI: Record<Locale, Ui> = { es, en, pt, fr };
export const LOCALE_NAMES: Record<Locale, string> = { es: "Español", en: "English", pt: "Português", fr: "Français" };

/** Same-page download states; initiating a browser save is not confirmation of device storage. */
export const DOWNLOAD_UI = {
  es: { find: "Obtener video", empty: "Pega un enlace para empezar", emptyHelp: "La vista previa aparecerá aquí.", ready: "Contenido listo", saving: "Descargando…", saveVideo: "Guardar video", saveAudio: "Guardar audio", savePhoto: "Guardar foto", saveFile: "Guardar archivo", fileReady: "Archivo preparado", fileHelp: "Pulsa Guardar archivo para iniciar la descarga en tu dispositivo.", initiated: "Descarga iniciada", initiatedHelp: "Comprueba las descargas de tu navegador. No podemos confirmar el guardado en tu dispositivo.", failedHelp: "Vuelve a obtener el enlace si ha caducado. Si el proveedor no entrega el archivo, inténtalo más tarde.", previewError: "No se puede reproducir la vista previa. Puedes intentar guardar el archivo; si el proveedor lo bloquea, verás un error.", shareHelp: "En iPhone, usa Compartir / guardar y elige Guardar en Archivos.", preview: "Vista previa del video", steps: ["Pega el enlace", "Previsualiza", "Guarda"] },
  en: { find: "Get video", empty: "Paste a link to get started", emptyHelp: "Your preview will appear here.", ready: "Content ready", saving: "Downloading…", saveVideo: "Save video", saveAudio: "Save audio", savePhoto: "Save photo", saveFile: "Save file", fileReady: "File prepared", fileHelp: "Press Save file to start the download on your device.", initiated: "Download started", initiatedHelp: "Check your browser downloads. We cannot confirm the file was saved on your device.", failedHelp: "Resolve the link again if it expired. If the provider does not deliver the file, try later.", previewError: "The preview cannot play. You can try saving the file; if the provider blocks it, you will see an error.", shareHelp: "On iPhone, use Share / save and choose Save to Files.", preview: "Video preview", steps: ["Paste link", "Preview", "Save"] },
  pt: { find: "Obter vídeo", empty: "Cole um link para começar", emptyHelp: "A prévia aparecerá aqui.", ready: "Conteúdo pronto", saving: "Baixando…", saveVideo: "Salvar vídeo", saveAudio: "Salvar áudio", savePhoto: "Salvar foto", saveFile: "Salvar arquivo", fileReady: "Arquivo preparado", fileHelp: "Pressione Salvar arquivo para iniciar o download no dispositivo.", initiated: "Download iniciado", initiatedHelp: "Confira os downloads do navegador. Não podemos confirmar o armazenamento no dispositivo.", failedHelp: "Obtenha o link novamente se expirou. Se o provedor não entregar o arquivo, tente mais tarde.", previewError: "Não foi possível reproduzir a prévia. Tente salvar o arquivo; se o provedor bloquear, um erro será exibido.", shareHelp: "No iPhone, use Compartilhar / salvar e escolha Salvar em Arquivos.", preview: "Prévia do vídeo", steps: ["Cole o link", "Veja a prévia", "Salve"] },
  fr: { find: "Obtenir la vidéo", empty: "Collez un lien pour commencer", emptyHelp: "L’aperçu apparaîtra ici.", ready: "Contenu prêt", saving: "Téléchargement…", saveVideo: "Enregistrer la vidéo", saveAudio: "Enregistrer l’audio", savePhoto: "Enregistrer la photo", saveFile: "Enregistrer le fichier", fileReady: "Fichier préparé", fileHelp: "Appuyez sur Enregistrer le fichier pour lancer le téléchargement sur votre appareil.", initiated: "Téléchargement lancé", initiatedHelp: "Consultez les téléchargements du navigateur. Nous ne pouvons pas confirmer l’enregistrement sur votre appareil.", failedHelp: "Résolvez à nouveau le lien s’il a expiré. Si le fournisseur ne livre pas le fichier, réessayez plus tard.", previewError: "L’aperçu ne peut pas être lu. Essayez d’enregistrer le fichier ; un blocage du fournisseur affichera une erreur.", shareHelp: "Sur iPhone, utilisez Partager / enregistrer puis Enregistrer dans Fichiers.", preview: "Aperçu de la vidéo", steps: ["Collez le lien", "Prévisualisez", "Enregistrez"] },
} satisfies Record<Locale, { find: string; empty: string; emptyHelp: string; ready: string; saving: string; saveVideo: string; saveAudio: string; savePhoto: string; saveFile: string; fileReady: string; fileHelp: string; initiated: string; initiatedHelp: string; failedHelp: string; previewError: string; shareHelp: string; preview: string; steps: string[] }>;
