import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Clipboard, Download, Image as ImageIcon, Link2, Music2, RotateCcw, Share2, Trash2, Video } from "lucide-react";
import { DOWNLOAD_UI, UI, type Locale } from "@/lib/i18n";
import { isValidTiktokUrl } from "@/lib/tiktok/url";
import type { DownloadKind, MediaKind, ResolveSuccess } from "@/lib/tiktok/types";

interface HistoryEntry { result: ResolveSuccess; kind: MediaKind; savedAt: string }
interface DownloadState { status: "idle" | "working" | "ready" | "done" | "error"; progress: number | null; file?: File; error?: string }

function downloadBlob(file: File) {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = file.name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function errorCodeMessage(code: string, locale: Locale): string {
  const t = UI[locale];
  const messages: Record<string, string> = { INVALID_URL: t.errorInvalidUrl, INVALID_KIND: t.errorInvalidKind, RATE_LIMIT: t.errorRate, NOT_FOUND: t.errorNotFound, PROVIDERS_DOWN: t.errorProviders, INTERNAL_ERROR: t.errorGeneric };
  return messages[code] ?? t.errorGeneric;
}
function bodyError(body: unknown): string {
  if (body && typeof body === "object" && typeof (body as Record<string, unknown>)["error"] === "string") return (body as Record<string, string>)["error"] ?? "INTERNAL_ERROR";
  return "INTERNAL_ERROR";
}
async function responseError(response: Response): Promise<string> {
  try { return bodyError(await response.json()); } catch { return "INTERNAL_ERROR"; }
}
function isResolveSuccess(value: unknown): value is ResolveSuccess {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  if (!data["video"] || typeof data["video"] !== "object") return false;
  const video = data["video"] as Record<string, unknown>;
  const nullableString = (v: unknown) => v === null || typeof v === "string";
  return data["ok"] === true && typeof data["tiktok_id"] === "string" && typeof data["source_url"] === "string" && typeof data["expires_at"] === "string" && typeof data["provider"] === "string" && nullableString(data["audio"]) && Array.isArray(data["images"]) && data["images"].every((image: unknown) => typeof image === "string") && ["hd", "normal", "thumbnail", "author", "title"].every((key) => nullableString(video[key])) && (video["duration"] === null || typeof video["duration"] === "number");
}
function formatDuration(duration: number | null): string | null {
  if (duration === null || !Number.isFinite(duration) || duration < 0) return null;
  return `${Math.floor(duration / 60)}:${Math.floor(duration % 60).toString().padStart(2, "0")}`;
}

export function Downloader({ locale, initialKind = "video", initialUrl = "", showHistory = true }: { locale: Locale; initialKind?: MediaKind; initialUrl?: string; showHistory?: boolean }) {
  const t = UI[locale];
  const d = DOWNLOAD_UI[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [url, setUrl] = useState(initialUrl);
  const [kind, setKind] = useState<MediaKind>(initialKind);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResolveSuccess | null>(null);
  const [states, setStates] = useState<Record<string, DownloadState>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [previewError, setPreviewError] = useState(false);
  const [thumbError, setThumbError] = useState(false);
  const busy = loading || Object.values(states).some((state) => state.status === "working");

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem("tikdrop-history") ?? "[]");
      if (Array.isArray(saved)) setHistory(saved.filter((entry): entry is HistoryEntry => Boolean(entry && typeof entry === "object" && isResolveSuccess(entry.result) && ["video", "audio", "images"].includes(entry.kind) && typeof entry.savedAt === "string")).slice(0, 10));
    } catch { setHistory([]); }
    return () => controller.current?.abort();
  }, []);

  const saveToHistory = (resolved: ResolveSuccess, selectedKind: MediaKind) => {
    setHistory((previous) => {
      const next = [{ result: resolved, kind: selectedKind, savedAt: new Date().toISOString() }, ...previous.filter((entry) => entry.result.tiktok_id !== resolved.tiktok_id)].slice(0, 10);
      try { window.localStorage.setItem("tikdrop-history", JSON.stringify(next)); } catch { /* Storage restrictions must not turn a successful lookup into an error. */ }
      return next;
    });
  };
  const resetPreview = () => { setPreviewError(false); setThumbError(false); setStates({}); };
  const resolve = async (event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    setError(null); setResult(null); resetPreview();
    const normalizedUrl = url.trim();
    if (!isValidTiktokUrl(normalizedUrl)) { setError("INVALID_URL"); inputRef.current?.focus(); return; }
    setLoading(true);
    controller.current = new AbortController();
    try {
      const response = await fetch("/api/resolve", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: normalizedUrl, kind }), signal: controller.current.signal });
      const body: unknown = await response.json();
      if (!response.ok) throw new Error(bodyError(body));
      if (!isResolveSuccess(body)) throw new Error("INTERNAL_ERROR");
      setResult(body); saveToHistory(body, kind);
    } catch (caught) {
      if (!controller.current?.signal.aborted) setError(caught instanceof Error ? caught.message : "INTERNAL_ERROR");
    } finally { setLoading(false); }
  };
  const paste = async () => {
    try { setUrl((await navigator.clipboard.readText()).trim()); setError(null); inputRef.current?.focus(); }
    catch { setError("CLIPBOARD"); }
  };

  const startDownload = async (downloadKind: DownloadKind, index: number, extension: string) => {
    if (!result || busy) return;
    const key = `${downloadKind}:${index}`;
    setStates((previous) => ({ ...previous, [key]: { status: "working", progress: null } }));
    controller.current = new AbortController();
    try {
      const response = await fetch(`/api/download?id=${encodeURIComponent(result.tiktok_id)}&kind=${downloadKind}&index=${index}`, { signal: controller.current.signal });
      if (!response.ok) throw new Error(await responseError(response));
      const type = response.headers.get("content-type") ?? "application/octet-stream";
      if (!response.body || /text\/|application\/(json|.*\+json)/i.test(type)) throw new Error("PROVIDERS_DOWN");
      const length = Number(response.headers.get("content-length"));
      const encoding = response.headers.get("content-encoding");
      const total = Number.isFinite(length) && length > 0 && (!encoding || encoding === "identity") ? length : null;
      const reader = response.body.getReader();
      const chunks: ArrayBuffer[] = [];
      let loaded = 0;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        if (chunk.value) {
          const copy = new Uint8Array(chunk.value.byteLength); copy.set(chunk.value); chunks.push(copy.buffer);
          loaded += chunk.value.byteLength;
          setStates((previous) => ({ ...previous, [key]: { status: "working", progress: total ? Math.min(99, Math.round(loaded / total * 100)) : null } }));
        }
      }
      if (!loaded || (total !== null && loaded !== total)) throw new Error("PROVIDERS_DOWN");
      const disposition = response.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="(tikdrop-[\d]+\.[a-z0-9]+)"/i)?.[1] ?? `tikdrop-${result.tiktok_id}${downloadKind === "image" ? `-${index + 1}` : ""}.${extension}`;
      const file = new File(chunks, filename, { type });
      // Keep the final save on a fresh, explicit user gesture (required by Safari/iOS).
      setStates((previous) => ({ ...previous, [key]: { status: "ready", progress: 100, file } }));
    } catch (caught) {
      if (!controller.current?.signal.aborted) setStates((previous) => ({ ...previous, [key]: { status: "error", progress: null, error: caught instanceof Error ? caught.message : "INTERNAL_ERROR" } }));
    }
  };
  const saveFile = (key: string) => {
    const file = states[key]?.file;
    if (!file) return;
    try { downloadBlob(file); setStates((previous) => ({ ...previous, [key]: { ...previous[key], status: "done", progress: 100, file } })); }
    catch { setStates((previous) => ({ ...previous, [key]: { status: "error", progress: null, file } })); }
  };
  const share = async (key: string) => {
    const file = states[key]?.file;
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: file.name });
      // Share completion does not prove that the user chose to save the file.
      setStates((previous) => ({ ...previous, [key]: { status: "ready", progress: 100, file } }));
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setStates((previous) => ({ ...previous, [key]: { status: "error", progress: null, file } }));
    }
  };
  const downloadAnother = () => {
    setResult(null); setUrl(""); setError(null); resetPreview();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };
  const actions = result ? [
    ...(result.video.hd ? [{ kind: "hd" as const, index: 0, label: d.saveVideo, format: t.hd, extension: "mp4", icon: <Video size={16} /> }] : []),
    ...(result.video.normal ? [{ kind: "normal" as const, index: 0, label: d.saveVideo, format: t.normal, extension: "mp4", icon: <Video size={16} /> }] : []),
    ...(result.audio ? [{ kind: "audio" as const, index: 0, label: d.saveAudio, format: t.mp3, extension: "mp3", icon: <Music2 size={16} /> }] : []),
    ...result.images.map((_, index) => ({ kind: "image" as const, index, label: d.savePhoto, format: `${t.photo} ${index + 1}`, extension: "jpg", icon: <ImageIcon size={16} /> })),
  ] : [];
  const previewKind = result?.video.normal ? "normal" : result?.video.hd ? "hd" : null;

  return <div>
    <section className="glass-panel downloader-card" aria-label={t.download} aria-busy={busy}>
      <div className="kind-tabs" role="group" aria-label={t.download}>
        {(["video", "audio", "images"] as MediaKind[]).map((value) => <button key={value} type="button" className={`kind-tab ${kind === value ? "kind-tab-active" : ""}`} aria-pressed={kind === value} disabled={busy} onClick={() => { setKind(value); setResult(null); setError(null); resetPreview(); }}>{t[value]}</button>)}
      </div>
      <form onSubmit={(event) => void resolve(event)} noValidate>
        <label className="field-label" htmlFor={`tiktok-url-${initialKind}`}>{t.inputLabel}</label>
        <div className="url-row">
          <input ref={inputRef} id={`tiktok-url-${initialKind}`} className="url-input" type="text" inputMode="url" autoComplete="off" required disabled={busy} value={url} onChange={(event) => { setUrl(event.target.value); setError(null); }} placeholder={t.inputPlaceholder} aria-invalid={error === "INVALID_URL"} aria-describedby={`url-note-${initialKind}`} />
          <button type="button" className="button-secondary" disabled={busy} onClick={() => void paste()}><Clipboard size={15} />{t.paste}</button>
        </div>
        <button className="button-primary download-submit" type="submit" disabled={busy || !url.trim()}>{loading ? <span className="spinner" aria-hidden="true" /> : <Download size={17} />}{loading ? t.resolving : kind === "video" ? d.find : t.download}</button>
        <p id={`url-note-${initialKind}`} className="form-note"><Check size={14} className="mt-0.5 shrink-0" />{t.publicOnly}</p>
      </form>
      <div aria-live="polite" aria-atomic="true">
        {error && <div className="status-message" role="alert"><p>{error === "CLIPBOARD" ? t.clipboardError : errorCodeMessage(error, locale)}</p>{error !== "CLIPBOARD" && <button type="button" className="button-secondary mt-3" disabled={busy} onClick={() => void resolve()}><RotateCcw size={15} />{t.retry}</button>}</div>}
        {!result && !error && <><p className="flow-status" role="status">{loading ? <span className="spinner" aria-hidden="true" /> : <Link2 size={14} />}{loading ? t.resolving : d.empty}</p>{!loading && <div className="empty-preview"><Video size={22} strokeWidth={1.3} aria-hidden="true" /><p>{d.emptyHelp}</p></div>}</>}
        {result && <div className="result-card">
          <p className="flow-status mt-0 mb-4" role="status"><Check size={14} />{d.ready}</p>
          <div className="result-media">
            {result.video.thumbnail && !thumbError ? <img className="result-thumb" src={result.video.thumbnail} width={64} height={80} alt="" onError={() => setThumbError(true)} /> : <div className="result-placeholder" aria-hidden="true"><Video size={20} /></div>}
            <div className="min-w-0"><h2 className="result-title">{result.video.title ?? t.video}</h2><p className="result-meta">{result.video.author ? `${t.by} ${result.video.author}` : "TikTok"}{formatDuration(result.video.duration) ? ` · ${formatDuration(result.video.duration)}` : ""}</p></div>
          </div>
          {previewKind && !previewError && <video key={result.tiktok_id} className="video-preview" controls playsInline preload="none" aria-label={d.preview} poster={result.video.thumbnail ?? undefined} src={`/api/download?id=${encodeURIComponent(result.tiktok_id)}&kind=${previewKind}&index=0`} onError={() => setPreviewError(true)} />}
          {previewError && <p className="download-note" role="status">{d.previewError}</p>}
          <div className="action-grid">{actions.map((action) => {
            const key = `${action.kind}:${action.index}`;
            const state = states[key] ?? { status: "idle", progress: null };
            const working = state.status === "working";
            const canSave = Boolean(state.file);
            return <div key={key}>
              <button type="button" className="action-button" disabled={busy} onClick={() => canSave ? saveFile(key) : void startDownload(action.kind, action.index, action.extension)}>
                {working && state.progress !== null && <span className="action-progress" style={{ width: `${state.progress}%` }} />}
                <span className="action-content"><span className="inline-flex items-center gap-2">{working ? <span className="spinner" aria-hidden="true" /> : state.status === "done" ? <Check size={16} /> : action.icon}{working ? d.saving : canSave ? d.saveFile : state.status === "error" ? t.retry : action.label}</span><small>{working ? state.progress === null ? t.preparing : `${state.progress}%` : action.format}</small></span>
              </button>
              {state.status === "ready" && <p className="download-note" role="status">{d.fileReady}. {d.fileHelp}</p>}
              {state.status === "done" && <p className="download-note" role="status">{d.initiated}. {d.initiatedHelp}</p>}
              {state.status === "error" && <p className="download-note" role="alert">{errorCodeMessage(state.error ?? "INTERNAL_ERROR", locale)} {d.failedHelp}</p>}
              {canSave && <button type="button" className="button-secondary share-button" disabled={busy} onClick={() => void share(key)}><Share2 size={16} />{t.shareSave}</button>}
              {canSave && <p className="download-note">{d.shareHelp}</p>}
            </div>;
          })}</div>
          <button type="button" className="button-secondary mt-4 w-full" disabled={busy} onClick={downloadAnother}><RotateCcw size={15} />{t.downloadAnother}</button>
        </div>}
      </div>
    </section>
    {showHistory && <section className="history-section" aria-labelledby={`history-${initialKind}`}>
      <div className="flex items-center justify-between gap-3"><h2 id={`history-${initialKind}`} className="section-heading">{t.history}</h2>{history.length > 0 && <button type="button" className="button-secondary" onClick={() => { setHistory([]); try { window.localStorage.removeItem("tikdrop-history"); } catch { /* Session-only history remains usable. */ } }}><Trash2 size={14} />{t.clear}</button>}</div>
      {history.length === 0 ? <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t.emptyHistory}</p> : <div className="mt-3">{history.map((entry) => <div className="history-card" key={`${entry.result.tiktok_id}-${entry.savedAt}`}><div className="min-w-0"><p className="history-title">{entry.result.video.title ?? entry.result.source_url}</p><p className="history-meta">{entry.result.video.author ?? "TikTok"} · {t[entry.kind]}</p></div><button type="button" className="button-secondary" disabled={busy} onClick={() => { setResult(entry.result); setUrl(entry.result.source_url); setKind(entry.kind); setError(null); resetPreview(); }}>{t.reopen}</button></div>)}</div>}
    </section>}
  </div>;
}
