import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Clipboard, Download, Image as ImageIcon, Music2, RotateCcw, Share2, Trash2, Video } from "lucide-react";
import { UI, type Locale } from "@/lib/i18n";
import type { DownloadKind, MediaKind, ResolveSuccess } from "@/lib/tiktok/types";

interface HistoryEntry {
  result: ResolveSuccess;
  kind: MediaKind;
  savedAt: string;
}

type DownloadStatus = "idle" | "working" | "done" | "error" | "share";
interface DownloadState {
  status: DownloadStatus;
  progress: number | null;
  file?: File;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function errorCodeMessage(code: string, locale: Locale): string {
  const t = UI[locale];
  const messages: Record<string, string> = {
    INVALID_URL: t.errorInvalidUrl,
    INVALID_KIND: t.errorInvalidKind,
    RATE_LIMIT: t.errorRate,
    NOT_FOUND: t.errorNotFound,
    PROVIDERS_DOWN: t.errorProviders,
    INTERNAL_ERROR: t.errorGeneric,
  };
  return messages[code] ?? t.errorGeneric;
}

async function responseError(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && typeof (body as Record<string, unknown>)["error"] === "string") {
      return (body as Record<string, string>)["error"] ?? "INTERNAL_ERROR";
    }
  } catch {
    return "INTERNAL_ERROR";
  }
  return "INTERNAL_ERROR";
}

function isResolveSuccess(value: unknown): value is ResolveSuccess {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return data["ok"] === true && typeof data["tiktok_id"] === "string" && Boolean(data["video"]) && Array.isArray(data["images"]);
}

function formatDuration(duration: number | null): string | null {
  if (duration === null || !Number.isFinite(duration)) return null;
  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function Downloader({ locale, initialKind = "video", initialUrl = "", showHistory = true }: { locale: Locale; initialKind?: MediaKind; initialUrl?: string; showHistory?: boolean }) {
  const t = UI[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [kind, setKind] = useState<MediaKind>(initialKind);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResolveSuccess | null>(null);
  const [states, setStates] = useState<Record<string, DownloadState>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem("tikdrop-history") ?? "[]");
      if (Array.isArray(saved)) setHistory(saved.filter((entry): entry is HistoryEntry => Boolean(entry && typeof entry === "object" && "result" in entry)).slice(0, 10));
    } catch {
      setHistory([]);
    }
  }, []);

  const saveToHistory = (resolved: ResolveSuccess, selectedKind: MediaKind) => {
    setHistory((previous) => {
      const next = [{ result: resolved, kind: selectedKind, savedAt: new Date().toISOString() }, ...previous.filter((entry) => entry.result.tiktok_id !== resolved.tiktok_id)].slice(0, 10);
      window.localStorage.setItem("tikdrop-history", JSON.stringify(next));
      return next;
    });
  };

  const resolve = async (event?: FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setStates({});
    try {
      const response = await fetch("/api/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, kind }),
      });
      const body: unknown = await response.json();
      if (!response.ok || !isResolveSuccess(body)) throw new Error(await responseError(response));
      setResult(body);
      saveToHistory(body, kind);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "INTERNAL_ERROR");
    } finally {
      setLoading(false);
    }
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text.trim());
      setError(null);
      inputRef.current?.focus();
    } catch {
      setError("CLIPBOARD");
    }
  };

  const startDownload = async (downloadKind: DownloadKind, index: number, extension: string) => {
    const key = `${downloadKind}:${index}`;
    setStates((previous) => ({ ...previous, [key]: { status: "working", progress: 0 } }));
    try {
      if (!result) return;
      const response = await fetch(`/api/download?id=${encodeURIComponent(result.tiktok_id)}&kind=${downloadKind}&index=${index}`);
      if (!response.ok) throw new Error(await responseError(response));
      if (!response.body) throw new Error("INTERNAL_ERROR");
      const total = Number(response.headers.get("content-length")) || null;
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let loaded = 0;
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        if (chunk.value) {
          chunks.push(chunk.value);
          loaded += chunk.value.byteLength;
          setStates((previous) => ({ ...previous, [key]: { status: "working", progress: total ? Math.min(99, Math.round((loaded / total) * 100)) : null } }));
        }
      }
      const parts = chunks.map((chunk) => { const copy = new Uint8Array(chunk.byteLength); copy.set(chunk); return copy.buffer; });
      const blob = new Blob(parts, { type: response.headers.get("content-type") ?? "application/octet-stream" });
      const filename = `tikdrop-${result.tiktok_id}.${extension}`;
      const file = new File([blob], filename, { type: blob.type });
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (ios && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        setStates((previous) => ({ ...previous, [key]: { status: "share", progress: 100, file } }));
      } else {
        downloadBlob(blob, filename);
        setStates((previous) => ({ ...previous, [key]: { status: "done", progress: 100 } }));
      }
    } catch {
      setStates((previous) => ({ ...previous, [key]: { status: "error", progress: null } }));
    }
  };

  const share = async (key: string) => {
    const file = states[key]?.file;
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: file.name });
      setStates((previous) => ({ ...previous, [key]: { status: "done", progress: 100 } }));
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setStates((previous) => ({ ...previous, [key]: { status: "error", progress: null } }));
    }
  };

  const downloadAnother = () => {
    setResult(null);
    setUrl("");
    setError(null);
    setStates({});
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const actions = result ? [
    ...(result.video.hd ? [{ kind: "hd" as const, index: 0, label: t.hd, extension: "mp4", icon: <Video size={17} /> }] : []),
    ...(result.video.normal ? [{ kind: "normal" as const, index: 0, label: t.normal, extension: "mp4", icon: <Download size={17} /> }] : []),
    ...(result.audio ? [{ kind: "audio" as const, index: 0, label: t.mp3, extension: "mp3", icon: <Music2 size={17} /> }] : []),
    ...result.images.map((_, index) => ({ kind: "image" as const, index, label: `${t.photo} ${index + 1}`, extension: "jpg", icon: <ImageIcon size={17} /> })),
  ] : [];

  return (
    <div>
      <section className="glass-panel downloader-card" aria-label={t.download}>
        <div className="kind-tabs" role="group" aria-label={t.download}>
          {(["video", "audio", "images"] as MediaKind[]).map((value) => <button key={value} type="button" className={`kind-tab ${kind === value ? "kind-tab-active" : ""}`} aria-pressed={kind === value} onClick={() => setKind(value)}>{t[value]}</button>)}
        </div>
        <form onSubmit={(event) => void resolve(event)}>
          <label className="field-label" htmlFor={`tiktok-url-${initialKind}`}>{t.inputLabel}</label>
          <div className="url-row">
            <input ref={inputRef} id={`tiktok-url-${initialKind}`} className="url-input" type="url" inputMode="url" autoComplete="off" required value={url} onChange={(event) => setUrl(event.target.value)} placeholder={t.inputPlaceholder} aria-describedby={`url-note-${initialKind}`} />
            <button type="button" className="button-secondary" onClick={() => void paste()}><Clipboard size={17} />{t.paste}</button>
          </div>
          <button className="button-primary download-submit" type="submit" disabled={loading || !url.trim()}>
            {loading ? <span className="spinner" aria-hidden="true" /> : <Download size={19} />}{loading ? t.resolving : t.download}
          </button>
          <p id={`url-note-${initialKind}`} className="form-note"><Check size={15} className="mt-0.5 shrink-0 text-cyan" />{t.publicOnly}</p>
        </form>
        <div aria-live="polite" aria-atomic="true">
          {error && <div className="status-message" role="alert"><p>{error === "CLIPBOARD" ? t.clipboardError : errorCodeMessage(error, locale)}</p>{error !== "CLIPBOARD" && <button type="button" className="mt-3 inline-flex min-h-12 items-center gap-2 font-bold text-foreground" onClick={() => void resolve()}><RotateCcw size={16} />{t.retry}</button>}</div>}
          {result && <div className="result-card">
            <div className="result-media">
              {result.video.thumbnail ? <img className="result-thumb" src={result.video.thumbnail} alt="" loading="lazy" /> : <div className="result-placeholder" aria-hidden="true">TD</div>}
              <div className="min-w-0">
                <h2 className="result-title">{result.video.title ?? t.video}</h2>
                <p className="result-meta">{result.video.author ? `${t.by} ${result.video.author}` : "TikTok"}{formatDuration(result.video.duration) ? ` · ${t.duration} ${formatDuration(result.video.duration)}` : ""}</p>
                <p className="mt-2 text-xs text-cyan">{result.provider}</p>
              </div>
            </div>
            <div className="action-grid">
              {actions.map((action) => {
                const key = `${action.kind}:${action.index}`;
                const state = states[key] ?? { status: "idle" as const, progress: null };
                const working = state.status === "working";
                return <div key={key} className={actions.length % 2 === 1 && action === actions[actions.length - 1] ? "action-wide" : ""}>
                  <button type="button" className={`action-button ${state.status === "done" ? "action-done" : ""}`} disabled={working} onClick={() => void startDownload(action.kind, action.index, action.extension)}>
                    {working && state.progress !== null && <span className="action-progress" style={{ width: `${state.progress}%` }} />}
                    <span className="action-content"><span className="inline-flex items-center gap-2">{state.status === "done" ? <Check size={17} /> : action.icon}{state.status === "error" ? t.retry : state.status === "done" ? t.downloaded : action.label}</span><span className="text-xs text-muted-foreground">{working ? state.progress === null ? t.preparing : `${state.progress}%` : state.status === "error" ? t.downloadError : ""}</span></span>
                  </button>
                  {state.status === "share" && <button type="button" className="button-secondary share-button" onClick={() => void share(key)}><Share2 size={17} />{t.shareSave}</button>}
                </div>;
              })}
            </div>
            <button type="button" className="mt-4 inline-flex min-h-12 items-center gap-2 text-sm font-bold text-cyan" onClick={downloadAnother}><RotateCcw size={16} />{t.downloadAnother}</button>
          </div>}
        </div>
      </section>
      {showHistory && <section className="history-section" aria-labelledby={`history-${initialKind}`}>
        <div className="mt-8 flex items-center justify-between gap-3"><h2 id={`history-${initialKind}`} className="section-heading">{t.history}</h2>{history.length > 0 && <button type="button" className="button-secondary min-h-12" onClick={() => { setHistory([]); window.localStorage.removeItem("tikdrop-history"); }}><Trash2 size={16} />{t.clear}</button>}</div>
        {history.length === 0 ? <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t.emptyHistory}</p> : <div className="mt-4 grid gap-2">{history.map((entry) => <div className="history-card" key={`${entry.result.tiktok_id}-${entry.savedAt}`}><div className="min-w-0"><p className="history-title">{entry.result.video.title ?? entry.result.source_url}</p><p className="history-meta">{entry.result.video.author ?? "TikTok"} · {t[entry.kind]}</p></div><button type="button" className="button-secondary shrink-0" onClick={() => { setResult(entry.result); setUrl(entry.result.source_url); setKind(entry.kind); setError(null); }}>{t.reopen}</button></div>)}</div>}
      </section>}
    </div>
  );
}
