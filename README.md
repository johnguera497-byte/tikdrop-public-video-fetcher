# Tikdrop Public Video Fetcher

Crea una aplicación full-stack real llamada TikDrop para descargar contenido público de TikTok, sin registro/login y con uso anónimo. IMPORTANTE: implementa únicamente descargas de contenido al que el usuario tenga derecho o autorización; muestra avisos de copyright/atribución, no accedas a contenido privado, no eludas controles de acceso ni restricciones técnicas. No afirmes que una descarga está disponible si el proveedor no la devuelve realmente.

STACK Y ARQUITECTURA
- React + TypeScript + Tailwind, backend server-side y PostgreSQL con RLS. Usa rutas de servidor nativas del stack generado (TanStack Start server routes si ese es el stack; si el proyecto usa Supabase clásico, Edge Functions). Nunca llames proveedores externos desde navegador.
- No devolver HTML crudo al cliente: APIs siempre JSON excepto el stream binario de /api/download.
- CORS allowlist explícita para preview Lovable, producción confirmada y localhost; nunca '*'; Vary: Origin.
- Sin auth, cuentas ni contraseñas.
- Secretos exclusivamente server-side.
- Antes de afirmar completitud, ejecuta build/typecheck y corrige errores.

PROVEEDORES (SOLO SERVIDOR; respeta exactamente los endpoints y parámetros)
Headers de salida: Chrome Windows User-Agent, Origin y Referer del proveedor. Timeout por proveedor AbortSignal.timeout(12000). Fallback estricto tiktokio -> ssstik -> tikwm.
1) POST https://tiktokio.com/api-tik/html JSON {vid:url,prefix:"tiktokio.com"}.
Perfil público: POST https://tiktokio.com/api-tik/profile/html JSON {user:handle,prefix:"tiktokio.com"}.
2) ssstik: GET https://ssstik.io/es, conservar Set-Cookie (getSetCookie y fallback header); extraer token regex /&quot;tt&quot;:&quot;([^&]+)&quot;/; POST https://ssstik.io/abc?url=dl form-urlencoded id=<url>&tt=<token>, hx-request:true, hx-target:target, Origin/Referer/Cookie correctos.
3) GET https://www.tikwm.com/api/?url=<encoded-url>; solo code===0 y data. Leer play, hdplay opcional, music, cover/origin_cover, title, duration, author.nickname/unique_id, images.
Parseo HTML: decodificar &amp; &quot; &#39; &apos; &lt; &gt; entidades numéricas decimal/hex y \/. Extraer primer img, primer h3, autor de URL. Recorrer href y aceptar solo .mp4/.mp3 o endpoints /download, /api-tik/download, /video/media/, /music/, url=dl, mime_type=video_mp4, mime_type=audio, sf=.mp3. Deduplicar; descartar watermark salvo “without watermark”/“sin marca”. Clasificar audio, HD y normal. Extraer .images-grid imgs. Validar URLs de medios y no aceptar URL arbitraria del cliente.
- Si un proveedor falla o no da el tipo pedido, guardar provider_health ok=false y continuar. NOT_FOUND solo cuando hubo 404 y ninguno resolvió; de otro modo PROVIDERS_DOWN 502.

BASE DE DATOS
Crear migración SQL para public.videos(id uuid PK default gen_random_uuid(), tiktok_id text unique not null, source_url text, payload jsonb, provider text, created_at timestamptz default now(), expires_at timestamptz not null; index expires_at); provider_health(id serial PK, provider text not null, ok boolean not null, latency_ms int, checked_at timestamptz default now(); index(provider,checked_at desc)); rate_limit(ip text,window_start timestamptz,hits int default 0, PK(ip,window_start)); downloads(id bigserial PK,tiktok_id text,provider text,kind text,created_at timestamptz default now(), index created_at desc); settings(key text PK,value text). RLS en todas. videos SELECT anon/authenticated; escrituras solo service_role. Resto solo service_role.
RPC consume_rate_limit(p_ip text,p_window_start timestamptz) returns integer, SECURITY DEFINER, search_path=public, INSERT ON CONFLICT (ip,window_start) DO UPDATE SET hits=rate_limit.hits+1 RETURNING hits; revocar execute a PUBLIC/anon/authenticated y otorgar solo service_role. Si la plataforma no permite función RPC para service_role, implementar alternativa segura documentada y no exponerla al cliente.

API
POST /api/resolve + OPTIONS: JSON {url,kind:"video"|"audio"|"images"}; validar /^https?:\/\/(www\.|vm\.|vt\.)?tiktok\.com\//; vm/vt seguir redirección server-side y validar URL final; extraer id /(?:video|photo)\/(\d+)/. 400 INVALID_URL / INVALID_KIND. Rate limit 20/IP/minuto; IP cf-connecting-ip, primer x-forwarded-for o x-real-ip; llamada 21 => 429 RATE_LIMIT. Caché 90 min: Map proceso primero, luego DB expires_at>now; devolver solo si payload incluye links del kind solicitado; DB hit hidrata Map. Ejecutar fallback estricto y registrar cada intento health. Guardar/upsert video, download log, memoria y responder JSON {ok:true,provider,video:{hd,normal,thumbnail,author,title,duration},audio,images:[],expires_at}. Errores consistentes INVALID_URL, INVALID_KIND, INVALID_PROFILE, RATE_LIMIT, NOT_FOUND, PROVIDERS_DOWN, INTERNAL_ERROR.
POST /api/resolve-profile: {user}, quitar @ inicial y validar /^[A-Za-z0-9._-]{1,32}$/; rate limit; tiktokio profile endpoint, health log, parsear posts y responder [{tiktok_id,thumb,video}], 404 si vacío.
POST /api/public/hooks/healthcheck: secreto cron; probar los 3 proveedores con URL pública fija de TikTok, registrar health. Dos ciclos consecutivos con todos caídos => settings providers_down=1; en caso contrario 0; providers_down_streak actualizado. Programar cada 30 minutos mediante scheduler disponible. Preparar opcionalmente RESEND_API_KEY y ALERT_EMAIL, sin exigirlos.
GET /api/download: solo id cacheado + kind hd|normal|audio|image + índice; resolver URL desde payload DB, nunca aceptar URL remota arbitraria. Validar estrictamente host/esquema y URL exacta guardada. Fetch server-side con timeout y headers necesarios, streaming binario con Content-Type, Content-Disposition attachment filename tikdrop-<id>.<ext>, Content-Length si existe, Cache-Control private,no-store. No aceptar destinos privados/locales ni redirecciones a IP privada; revalidar cada redirect/host. Cliente lee ReadableStream, progreso real si Content-Length, Blob y descarga en misma pestaña con URL temporal, revocar; iOS si navigator.share y File disponible, ofrecer compartir/guardar como acción voluntaria; estado descargado y reintentar. No crear open proxy.

FRONTEND Y DISEÑO
- Estética iOS 26 Liquid Glass, oscuro atmosférico, degradados sutiles cyan #25F4EE y coral #FE2C55, cristales con blur, borde 1px translúcido, profundidad y radios 24-32px. Elegante y con presencia, no vacío ni recargado.
- Input grande, Pegar con clipboard, botón Descargar, resultados aria-live polite/atomic, spinner, errores específicos + reintentar, tarjeta thumbnail/title/author/duration, acciones MP4 HD/normal/MP3/fotos con progreso por botón. Descargar otro enfoca input.
- Historial últimas 10 en localStorage, leer solo tras hidratación, reabrir y borrar.
- Móvil: ancho completo, botones apilados, mínimo 48px. TODOS input/textarea/select font-size >=16px en móvil; viewport width=device-width, initial-scale=1.
- Accesibilidad: labels, foco visible, status/alert y aria-live.
- Idiomas /es /en /pt /fr, español base; selector idioma y traducciones completas de UI.
- / redirige /es. Páginas /es/descargar-audio, /es/historias, /es/perfil (API resolve-profile), /es/blog con 3 artículos útiles. Páginas /privacidad, /terminos, /dmca, /contacto y 404 propia.
- Banner cookies persistente localStorage; avisos claros: no afiliación TikTok/ByteDance, no alojamos permanentemente; contenido y derechos pertenecen a creadores. Dos espacios AdSense comentados/preparados, sin cargar anuncios hasta que se configuren publisher/consent.
- SEO: title/meta description únicos por ruta e idioma, canonical, hreflang es/en/pt/fr y x-default /es, OG/Twitter card con og-image.svg. JSON-LD WebApplication, FAQPage, BreadcrumbList en home y BreadcrumbList internas. 8 FAQ naturales por idioma. Home de cada idioma mínimo 600 palabras útiles reales con guías Android/iPhone/PC, limitaciones, privacidad, derechos y troubleshooting. robots.txt y sitemap.xml SOLO usando URL pública real confirmada; si no hay URL pública, dejar pendiente/configurable sin inventarla.
- No simular éxito con mocks ni usar enlaces ficticios. Si proveedor bloquea automatización, mostrar error real y documentar limitación.

CRITERIOS DE VALIDACIÓN
Implementar pruebas para URL/kind inválidos, rate limit (21ª), cache hit, fallback, proveedores caídos, SSRF/redirects del proxy, descarga streaming, CORS sin wildcard, y build/typecheck. Añadir README con variables de entorno, migraciones, despliegue, scheduler, configuración de dominios y límites. No afirmar pruebas externas de proveedores reales si no se ejecutaron.
Primero crea estructura completa, DB/migraciones, endpoints seguros y UI; luego ejecuta validaciones y corrige.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://tikdrop-public-video-fetcher.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/11fe0e43-8ac5-4e7e-9d69-5d83d700f597).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
