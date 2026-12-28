"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_MARKER, type Dataset, type GeoEvent, type MapCamera, type MarkerStyle, type RecClass, type TargetParcel } from "@/lib/types";
import type { FocusMapInputT } from "@/lib/ai/tools";
import { applyFilter, bboxOf, coreBbox, datedEvents, EMPTY_FILTER, halfWindow, rangeOf, type Filter } from "./explorer-state";
import { parcelFromDataset, REC_CLASS_HINT, REC_CLASS_LABEL, REC_CLASSES, type AstmRingId } from "@/lib/esa/astm";
import { DEFAULT_RING_VISIBILITY, databaseColor, databasesIn, formatMiles, hitPaint, isEsaDataset, ringBbox } from "@/lib/map/astm-layers";
import { TargetParcelPanel } from "./TargetParcelPanel";
import { defaultPeriod, type Period } from "@/lib/period";
import { MapView } from "./MapView";
import { Timeline } from "./Timeline";
import { DetailPanel } from "./DetailPanel";
import { ChatPanel, type ChatHandle } from "./ChatPanel";
import { AskBar } from "./AskBar";
import { DesignPanel } from "./DesignPanel";
import { SourcesPanel, type LibraryItem } from "./SourcesPanel";
import { Logo } from "@/components/Logo";
import { buildStyle, isDarkTheme, themeById } from "@/lib/map/styles";
import { LookOverlay } from "./LookOverlay";
import { useClickOutside } from "@/lib/use-click-outside";
import { AccountMenu, type SessionUser } from "./AccountMenu";
import { NotesLayer } from "./Notes";
import { PriorFirmFindingsPanel } from "./PriorFirmFindingsPanel";
import { noteVisible, type Note, type SharedView } from "@/lib/share-types";
import type { BriefCitation } from "@/lib/ai/brief";
import { useCitationViewer } from "./CitationViewer";
import { ExportBriefButton } from "./ExportBriefButton";
import type { BriefingShare } from "./Briefing";
import type { Brief } from "@/lib/ai/brief";


export function Explorer({
  dataset: initial,
  defaultTheme,
  mode,
  editable,
  user = null,
  library = [],
  shared = null,
  demoBrief = null,
}: {
  dataset: Dataset;
  defaultTheme: string;
  mode: "studio" | "view";
  editable: boolean;
  user?: SessionUser;
  library?: LibraryItem[];
  // Opened from a shared link: the view to restore.
  shared?: SharedView | null;
  // Read-only sample package: precomputed ASTM briefing, no model call.
  demoBrief?: Brief | null;
}) {
  const studio = mode === "studio";
  const router = useRouter();
  // Plan features: notes, map design and outside research are Pro. Public
  // stories (no organization) are designed by the Telligis admin.
  const pro = user?.org?.plan === "pro";
  const designAllowed = pro || !initial.org;
  // Links to an organization's own stories are part of Pro; public
  // stories, and views opened from a link, can be shared by anyone.
  const canShare = !!initial.public || !initial.org || !!shared || pro || !!user?.superAdmin;
  const canAddFiles = !!user?.superAdmin || user?.org?.plan === "solo" || pro;
  // The dataset is held in state so the sources panel can swap in a fresh
  // copy after documents are added or removed.
  const [dataset, setDataset] = useState(initial);
  // A story that has not been built yet: Studio opens on the sources panel
  // and the first upload creates it.
  const isNew = !dataset.id;
  const hasEvents = dataset.events.length > 0;
  const [filter, setFilter] = useState<Filter>(() => (shared ? { ...EMPTY_FILTER, ...shared.filter } : EMPTY_FILTER));
  // A shared view stays exactly as the sharer left it, briefing included,
  // until the reader moves the map or the timeline.
  const [pinned, setPinned] = useState(Boolean(shared));
  const unpin = useCallback(() => setPinned(false), []);
  const [briefKey, setBriefKey] = useState(0);
  // Outside context topics proposed at ingest. Toggles persist on the story
  // for people who can edit it; viewers' choices last for the visit.
  const [contexts, setContexts] = useState(() => (shared ? (dataset.contexts ?? []).map((t) => ({ ...t, enabled: shared.contexts.includes(t.id) })) : dataset.contexts ?? []));
  const setEnabledContexts = useCallback(
    (ids: string[]) => {
      setPinned(false);
      const on = new Set(ids);
      setContexts((cs) => cs.map((t) => ({ ...t, enabled: on.has(t.id) })));
      if (editable && dataset.id) void fetch(`/api/datasets/${dataset.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ contexts: ids }) });
    },
    [editable, dataset.id],
  );
  const events = useMemo(() => applyFilter(dataset, filter), [dataset, filter]);
  const range = useMemo(() => rangeOf(dataset, filter), [dataset, filter]);
  const span = range[1] - range[0];
  const storedParcel = dataset.targetParcel && Number.isFinite(dataset.targetParcel.lat) && Number.isFinite(dataset.targetParcel.lng) ? dataset.targetParcel : null;
  // Phase I ESA chrome is on for Studio and any story with events, so a
  // consultant can set the subject parcel before ingest writes ESA fields.
  const esa = studio || hasEvents || isEsaDataset(dataset) || Boolean(storedParcel);
  const parcel = useMemo(() => storedParcel ?? (esa ? parcelFromDataset(dataset) : null), [esa, storedParcel, dataset]);
  const [rings, setRings] = useState<Record<AstmRingId, boolean>>(DEFAULT_RING_VISIBILITY);
  const [parcelSaving, setParcelSaving] = useState(false);
  const [parcelError, setParcelError] = useState<string | null>(null);

  const [period, setPeriod] = useState<Period>(() => shared?.period ?? defaultPeriod(span, events.length));
  // The time window is the region the map shows.
  // Open on the middle half of the story.
  const [rawWin, setWinRaw] = useState<[number, number]>(() => shared?.window ?? (demoBrief ? range : halfWindow(range, datedEvents(events))));
  const setWin = useCallback((w: [number, number]) => setWinRaw(w), []);
  const win = useMemo<[number, number]>(() => {
    const MINW = 60000;
    const w = Math.min(Math.max(rawWin[1] - rawWin[0], MINW), span * 1.2 + MINW);
    let from = rawWin[0];
    if (from + w < range[0] + MINW) from = range[0] + MINW - w;
    if (from > range[1] - MINW) from = range[1] - MINW;
    return [from, from + w];
  }, [rawWin, range, span]);
  const [pFrom, pTo] = win;
  const [selectedId, setSelectedId] = useState<string | null>(shared?.selectedId ?? null);
  const [highlight, setHighlight] = useState<Set<string> | null>(() => (shared?.filter.eventIds ? new Set(shared.filter.eventIds) : null));
  const [caption, setCaption] = useState<string | null>(shared?.caption ?? null);
  // The opening frame: the core of the story, not its stray outliers.
  const home = useMemo(() => (parcel ? ringBbox(parcel, 1) : coreBbox(dataset.events) ?? dataset.summary.bbox), [parcel, dataset.events, dataset.summary.bbox]);
  const [bounds, setBounds] = useState<[number, number, number, number] | null>(home);
  const [boundsKey, setBoundsKey] = useState(0);
  const [panel, setPanel] = useState<"chat" | "look" | "stories" | "sources">(studio ? "sources" : "chat");
  // The panel is always open on wide screens. On phones it covers the map,
  // so there it opens from the menu and can be put away again.
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 768px)").matches, () => true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const panelOpen = wide || mobileOpen;
  // The timeline's height, so the ask bar and the map padding sit above it.
  const timelineRef = useRef<HTMLDivElement>(null);
  const [timelineH, setTimelineH] = useState(0);
  useEffect(() => {
    const el = timelineRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTimelineH(el.getBoundingClientRect().height + 12));
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasEvents]);
  const chatRef = useRef<ChatHandle | null>(null);
  const [chatBusy, setChatBusy] = useState(false);
  // Room the ask bar takes above the timeline (bar plus gap).
  const askH = isNew ? 0 : 56;
  const [themeId, setThemeId] = useState(defaultTheme);
  const [marker, setMarker] = useState<MarkerStyle>({ ...DEFAULT_MARKER, ...(dataset.marker ?? {}) });
  const markerColor = marker.color;
  const [saved, setSaved] = useState<{ theme: string; marker: MarkerStyle; at: string | null }>({ theme: defaultTheme, marker: { ...DEFAULT_MARKER, ...(dataset.marker ?? {}) }, at: dataset.savedAt ?? null });
  const [saving, setSaving] = useState(false);
  const dirty = studio && !isNew && (saved.theme !== themeId || JSON.stringify(saved.marker) !== JSON.stringify(marker));
  const savedAt = saved.at;
  const save = async () => {
    if (!studio || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/datasets/${dataset.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ theme: themeId, marker }) });
      const j = (await res.json()) as { savedAt?: string };
      if (res.ok) setSaved({ theme: themeId, marker, at: j.savedAt ?? new Date().toISOString() });
    } finally {
      setSaving(false);
    }
  };
  // The camera right now, and the saving of it as the story's default view.
  const [camera, setCamera] = useState<MapCamera | null>(null);
  const [viewSaving, setViewSaving] = useState(false);
  const [viewSavedAt, setViewSavedAt] = useState<string | null>(null);
  const saveView = async () => {
    if (!studio || !dataset.id || !camera || viewSaving) return;
    setViewSaving(true);
    try {
      const res = await fetch(`/api/datasets/${dataset.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ view: camera }) });
      if (res.ok) {
        setViewSavedAt(new Date().toISOString());
        setDataset((d) => ({ ...d, view: camera }));
      }
    } finally {
      setViewSaving(false);
    }
  };
  const theme = useMemo(() => themeById(themeId), [themeId]);
  const mapStyle = useMemo(() => buildStyle(theme), [theme]);

  // The camera is the viewer's: moving the time window never pans or zooms
  // the map. The region in view, together with the window, is what the
  // intelligence is about; the map reports its bounds after every move.
  const [viewBounds, setViewBounds] = useState<[number, number, number, number] | null>(null);
  // What the intelligence is about: the sharer's region while the view is pinned.
  const briefBounds = pinned && shared ? shared.bbox : viewBounds;

  // Back to the shared view after exploring away from it.
  const restore = () => {
    if (!shared) return;
    setFilter({ ...EMPTY_FILTER, ...shared.filter });
    setHighlight(shared.filter.eventIds ? new Set(shared.filter.eventIds) : null);
    setCaption(shared.caption ?? null);
    setSelectedId(shared.selectedId ?? null);
    if (shared.period) setPeriod(shared.period);
    setWinRaw(shared.window);
    setContexts((cs) => cs.map((t) => ({ ...t, enabled: shared.contexts.includes(t.id) })));
    setBounds(shared.bbox);
    setBoundsKey((k) => k + 1);
    setBriefKey((k) => k + 1);
    setPinned(true);
  };

  // Sharing: the view as it stands, with the briefing if one is finished.
  const lastBrief = useRef<BriefingShare | null>(null);
  const [exportShare, setExportShare] = useState<BriefingShare | null>(demoBrief ? { brief: demoBrief, sources: [], sig: "demo" } : null);
  const onBrief = useCallback((b: BriefingShare | null) => {
    lastBrief.current = b;
    setExportShare(b);
  }, []);
  const { openCitation, viewer: citationViewer } = useCitationViewer(dataset.sources);
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);
  useClickOutside(shareRef, Boolean(shareUrl), () => setShareUrl(null));

  // The reader's own notes on this story, and the ones a shared link carried.
  const [myNotes, setMyNotes] = useState<Note[]>([]);
  const [notesReady, setNotesReady] = useState(false);
  const [notesOn, setNotesOn] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const userEmail = user?.email ?? null;
  useEffect(() => {
    if (!userEmail || !dataset.id || !pro) return;
    let live = true;
    fetch(`/api/notes?dataset=${encodeURIComponent(dataset.id)}`)
      .then((r) => (r.ok ? r.json() : { notes: [] }))
      .then((j: { notes?: Note[] }) => {
        if (!live) return;
        setMyNotes(j.notes ?? []);
        setNotesReady(true);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [userEmail, dataset.id, pro]);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const writeNotes = useCallback(
    (next: Note[]) => {
      setMyNotes(next);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        void fetch("/api/notes", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ datasetId: dataset.id, notes: next }) });
      }, 600);
    },
    [dataset.id],
  );
  const closeNote = () => {
    const n = myNotes.find((x) => x.id === openNote);
    if (n && !n.text.trim()) writeNotes(myNotes.filter((x) => x.id !== n.id));
    setOpenNote(null);
  };
  useEffect(() => {
    if (!placing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPlacing(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [placing]);

  const selected = useMemo(() => (selectedId ? dataset.events.find((e) => e.id === selectedId) ?? null : null), [dataset, selectedId]);

  const focus = useCallback(
    (f: FocusMapInputT) => {
      const tr = f.timeRange && f.timeRange.length === 2 ? ([Date.parse(f.timeRange[0]), Date.parse(f.timeRange[1])] as [number, number]) : null;
      const validTr = tr && Number.isFinite(tr[0]) && Number.isFinite(tr[1]) && tr[1] > tr[0] ? tr : null;
      const nf: Filter = {
        timeRange: validTr,
        categories: f.categories && f.categories.length ? f.categories.map((c) => c.toLowerCase()) : null,
        placeContains: f.placeContains || null,
        eventIds: f.eventIds && f.eventIds.length ? f.eventIds : null,
        recClasses: filter.recClasses ?? null,
        databases: filter.databases ?? null,
      };
      setFilter(nf);
      setPinned(false);
      const ids = nf.eventIds ? new Set(nf.eventIds) : null;
      setHighlight(ids);
      setCaption(f.caption || null);
      const subset = applyFilter(dataset, nf);
      const focusList = ids ? subset.filter((e) => ids.has(e.id)) : subset;
      // Frame the matched events; fall back to the model's bbox only when nothing matched.
      const bb = bboxOf(focusList.length ? focusList : subset) ?? (f.bbox && f.bbox.length === 4 ? (f.bbox as [number, number, number, number]) : null);
      if (bb) {
        setBounds(bb);
        setBoundsKey((k) => k + 1);
      }
      const r = rangeOf(dataset, nf);
      // Show everything in the focused range at once: one window over it.
      setWin([r[0], r[1]]);
      if (focusList.length === 1) setSelectedId(focusList[0].id);
    },
    [dataset, setWin, filter.recClasses, filter.databases],
  );

  const reset = () => {
    setPinned(false);
    setFilter(EMPTY_FILTER);
    setHighlight(null);
    setCaption(null);
    setSelectedId(null);
    const r = rangeOf(dataset, EMPTY_FILTER);
    const np = defaultPeriod(r[1] - r[0], dataset.events.length);
    setPeriod(np);
    setBounds(home);
    setBoundsKey((k) => k + 1);
    setWin(halfWindow(r, datedEvents(dataset.events)));
  };

  const saveParcel = async (next: TargetParcel) => {
    if (!editable || !dataset.id || parcelSaving) return;
    setParcelSaving(true);
    setParcelError(null);
    try {
      const res = await fetch(`/api/datasets/${dataset.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ targetParcel: next }) });
      if (!res.ok) {
        const j = (await res.json().catch(() => ({}))) as { error?: string };
        setParcelError(j.error || "Could not save the parcel.");
        return;
      }
      setDataset((d) => ({ ...d, targetParcel: next }));
      setBounds(ringBbox(next, 1));
      setBoundsKey((k) => k + 1);
    } finally {
      setParcelSaving(false);
    }
  };

  const applyEsaFilter = (next: Filter) => {
    setPinned(false);
    setFilter(next);
  };

  const ask = (q: string) => {
    setPanel("chat");
    setMobileOpen(true);
    chatRef.current?.ask(q);
  };

  const share = async () => {
    if (!dataset.id || sharing) return;
    if (!canShare) {
      router.push("/pricing");
      return;
    }
    setSharing(true);
    setCopied(false);
    try {
      let path: string;
      if (pinned && shared) path = `/s/${shared.id}`;
      else {
        if (!camera || !viewBounds) return;
        const b = lastBrief.current;
        const res = await fetch("/api/views", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            datasetId: dataset.id,
            camera,
            bbox: viewBounds,
            window: win,
            period,
            selectedId,
            filter,
            caption,
            contexts: contexts.filter((t) => t.enabled).map((t) => t.id),
            via: shared?.id ?? null,
            ...(b ? { brief: b.brief, sources: b.sources, sig: b.sig } : {}),
          }),
        });
        if (!res.ok) throw new Error("share failed");
        path = ((await res.json()) as { url: string }).url;
      }
      const url = `${window.location.origin}${path}`;
      if (!wide && typeof navigator.share === "function") {
        try {
          await navigator.share({ title: dataset.name, url });
        } catch {
          /* dismissed */
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      } catch {
        /* the popover's Copy button still works */
      }
      setShareUrl(url);
    } catch {
      setShareUrl("error");
    } finally {
      setSharing(false);
    }
  };

  const startNote = () => {
    setMenuOpen(false);
    if (!user || !user.org) {
      router.push(`/signin?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    if (!pro) {
      router.push("/pricing");
      return;
    }
    if (!notesReady) return;
    setOpenNote(null);
    setNotesOn(true);
    setPlacing((v) => !v);
    if (!wide) setMobileOpen(false);
  };
  const onMapClick = (at: { lng: number; lat: number }) => {
    if (placing) {
      const now = new Date().toISOString();
      const n: Note = { id: crypto.randomUUID().replace(/-/g, "").slice(0, 12), lng: at.lng, lat: at.lat, from: pFrom, to: pTo, text: "", color: "yellow", createdAt: now, updatedAt: now };
      writeNotes([...myNotes, n]);
      setPlacing(false);
      setOpenNote(n.id);
      return true;
    }
    if (openNote) {
      closeNote();
      return true;
    }
    return false;
  };
  const mine = new Set(myNotes.map((n) => n.id));
  const sharedNotes = (shared?.notes ?? []).filter((n) => !mine.has(n.id)).map((n) => ({ ...n, id: `s-${n.id}`, author: n.author ?? shared?.by ?? "Shared" }));
  const shownNotes = notesOn ? [...myNotes, ...sharedNotes].filter((n) => n.id === openNote || noteVisible(n, pFrom, pTo)) : [];
  const noteCount = myNotes.length + sharedNotes.length;

  const filtered = Boolean(filter.timeRange || filter.categories || filter.placeContains || filter.eventIds || filter.recClasses?.length || filter.databases?.length);
  const selectedHit = selected && parcel ? hitPaint(selected, parcel) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  useClickOutside(switcherRef, switcherOpen, () => setSwitcherOpen(false));
  const menuRef = useRef<HTMLDivElement>(null);
  useClickOutside(menuRef, menuOpen, () => setMenuOpen(false));
  // Tabs inside the right panel. The bar only opens and closes the panel.
  const tabs: { id: "sources" | "look" | "stories" | "chat"; label: string }[] = [
    ...(studio ? [{ id: "sources" as const, label: "General" }] : []),
    ...(studio ? [{ id: "look" as const, label: `Appearance${dirty ? " •" : ""}` }] : []),
    ...(studio ? [{ id: "stories" as const, label: "Stories" }] : []),
    ...(!isNew ? [{ id: "chat" as const, label: "Summary" }] : []),
  ];
  // Edit | View: one control, only for people who can edit.
  const modeToggle =
    !isNew && editable ? (
      <span className="ml-1 inline-flex rounded-lg border border-line p-0.5 text-xs">
        <Link href={`/studio/${dataset.id}`} className={`rounded-md px-2.5 py-1 ${studio ? "bg-fog font-medium text-ink" : "text-mist hover:text-fog"}`} aria-current={studio ? "page" : undefined}>
          Edit
        </Link>
        <Link href={`/view/${dataset.id}`} className={`rounded-md px-2.5 py-1 ${!studio ? "bg-fog font-medium text-ink" : "text-mist hover:text-fog"}`} aria-current={!studio ? "page" : undefined}>
          View
        </Link>
      </span>
    ) : null;

  return (
    <div className="relative h-dvh w-full overflow-hidden" style={{ background: theme.background, colorScheme: isDarkTheme(theme) ? "dark" : "light" }}>
      {/* The side panel overlays the map, so MapLibre's controls shift left of it. */}
      <div className="absolute inset-0" style={{ "--ctrl-right": panelOpen && wide ? "412px" : "0px" } as React.CSSProperties}>
        <MapView
          events={events}
          color={markerColor}
          cursor={pTo}
          insetLeft={wide && selected ? 380 : 0}
          insetRight={wide && panelOpen ? 412 : 0}
          insetBottom={(hasEvents ? timelineH + 12 : 0) + askH}
          from={pFrom}
          to={pTo}
          highlight={highlight}
          selectedId={selectedId}
          bounds={bounds}
          boundsKey={boundsKey}
          mapStyle={mapStyle}
          marker={marker}
          parcel={parcel}
          rings={rings}
          colorByDatabase={esa}
          onSelect={setSelectedId}
          onViewBounds={setViewBounds}
          onCamera={setCamera}
          defaultView={dataset.view ?? null}
          viewKey={dataset.id || undefined}
          initialBounds={shared?.bbox ?? null}
          onUserMove={unpin}
          onMapClick={onMapClick}
          placing={placing}
          locked={Boolean(openNote)}
        >
          <NotesLayer
            notes={shownNotes}
            openId={openNote}
            window={win}
            onOpen={(id) => (openNote && id !== openNote ? (closeNote(), setOpenNote(id)) : setOpenNote(id))}
            onChange={(n) => writeNotes(myNotes.map((x) => (x.id === n.id ? n : x)))}
            onDelete={(id) => (writeNotes(myNotes.filter((x) => x.id !== id)), setOpenNote(null))}
          />
        </MapView>
        <LookOverlay theme={theme} />
      </div>

      {/* Top bar: one fixed bar. Name in the center switches between stories;
          actions on the right collapse into a menu on small screens. */}
      <header className="absolute inset-x-0 top-0 z-30 grid h-14 grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-line bg-ink/85 px-3 backdrop-blur md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start text-lg font-semibold tracking-[0.14em] hover:text-glow">
          <Logo size={40} /> <span className="hidden sm:inline">TELLIGIS</span>
        </Link>

        <div ref={switcherRef} className="relative min-w-0 justify-self-center">
          <button
            onClick={() => setSwitcherOpen((v) => !v)}
            className="flex max-w-[60vw] items-center gap-1.5 rounded-lg px-2 py-1.5 text-base font-semibold tracking-tight hover:bg-ink-3 md:max-w-lg md:text-lg"
            aria-haspopup="menu"
            aria-expanded={switcherOpen}
          >
            <span className="min-w-0">
              <span className="block truncate">{dataset.name}</span>
              {dataset.subtitle && <span className="-mt-0.5 block truncate text-[11px] font-normal tracking-normal text-mist">{dataset.subtitle}</span>}
            </span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0 text-dim">
              <path d="M2 4l4 4 4-4" />
            </svg>
          </button>
          {switcherOpen && (
            <>
              <div role="menu" className="absolute left-1/2 top-full z-40 mt-2 w-[320px] max-w-[92vw] -translate-x-1/2 rounded-xl border border-line bg-ink/95 p-1.5 shadow-2xl backdrop-blur">
                <div className="px-2.5 pb-1 pt-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-dim">Your packets</div>
                {library.length === 0 && <div className="px-2.5 py-2 text-xs text-dim">No packets yet. Upload files to create one.</div>}
                <ul className="scroll-thin max-h-[60vh] overflow-auto">
                  {library.map((d) => {
                    const current = d.id === dataset.id;
                    return (
                      <li key={d.id}>
                        <Link
                          href={`/${studio ? "studio" : "view"}/${d.id}`}
                          onClick={() => setSwitcherOpen(false)}
                          className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm ${current ? "bg-ink-3 text-fog" : "text-mist hover:bg-ink-3 hover:text-fog"}`}
                          role="menuitem"
                        >
                          <span className="truncate">{d.name}</span>
                          <span className="shrink-0 font-mono text-[10px] text-dim">{d.count}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {studio && (
                  <Link href="/studio" onClick={() => setSwitcherOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg border-t border-line px-2.5 py-2 text-sm text-glow hover:bg-ink-3" role="menuitem">
                    <span className="text-base leading-none">+</span> New package
                  </Link>
                )}
              </div>
            </>
          )}
        </div>

        <nav className="hidden items-center gap-1 justify-self-end md:flex">
          {filtered && (
            <button onClick={reset} className="rounded-lg px-3 py-1.5 text-sm text-mist hover:text-fog">
              Reset view
            </button>
          )}
          {studio && dirty && (
            <button onClick={save} disabled={saving} className="ml-1 rounded-lg bg-glow px-3 py-1.5 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-60" title="Save design changes">
              {saving ? "Saving" : "Save"}
            </button>
          )}
          {!isNew && hasEvents && (
            <span className="inline-flex items-center">
              <button
                onClick={startNote}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm ${placing ? "bg-amber-200 text-slate-900" : "text-mist hover:text-fog"}`}
                title={!user ? "Sign in to keep notes" : pro ? "Pin a note to a place on the map" : "Notes are part of Pro"}
              >
                <NoteIcon /> {placing ? "Click the map" : "Note"}
                {user && !pro && <span className="rounded-full bg-glow px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-ink">Pro</span>}
              </button>
              {noteCount > 0 && (
                <button onClick={() => setNotesOn((v) => !v)} className="rounded-lg px-2 py-1.5 text-xs text-dim hover:text-fog" title={notesOn ? "Hide notes" : "Show notes"}>
                  {notesOn ? "Hide" : "Show"} {noteCount}
                </button>
              )}
            </span>
          )}
          {!isNew && hasEvents && (
            <ExportBriefButton datasetId={dataset.id} brief={exportShare?.brief ?? shared?.brief ?? null} citationFlags={exportShare?.citationFlags} via={shared?.id ?? null} />
          )}
          {!isNew && (
            <div ref={wide ? shareRef : undefined} className="relative">
              <button onClick={share} disabled={sharing} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-fog hover:border-glow/50 disabled:opacity-60" title={canShare ? "Copy a link to exactly this view" : "Sharing your stories is part of Pro"}>
                <ShareIcon /> {sharing ? "Sharing" : "Share"}
                {!canShare && <span className="rounded-full bg-glow px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-ink">Pro</span>}
              </button>
              {wide && shareUrl && <SharePopover url={shareUrl} copied={copied} onCopied={() => setCopied(true)} />}
            </div>
          )}
          {modeToggle}
          <span className="ml-2">
            <AccountMenu user={user} compact />
          </span>
        </nav>

        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center justify-self-end rounded-lg text-mist hover:bg-ink-3 hover:text-fog md:hidden"
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
            {menuOpen ? <path d="M4 4l10 10M14 4L4 14" /> : <path d="M3 5h12M3 9h12M3 13h12" />}
          </svg>
        </button>
      </header>

      {menuOpen && (
        <div ref={menuRef} className="absolute inset-x-3 top-16 z-40 rounded-xl border border-line bg-ink/95 p-2 shadow-2xl backdrop-blur md:hidden">
          <div className="flex items-center justify-between px-2 py-1.5">
            {modeToggle ?? <span />}
            <AccountMenu user={user} compact />
          </div>
          {filtered && (
            <button onClick={() => (reset(), setMenuOpen(false))} className="w-full rounded-lg px-3 py-2 text-left text-sm text-mist hover:bg-ink-3 hover:text-fog">
              Reset view
            </button>
          )}
          <button
            onClick={() => (setMobileOpen(false), setMenuOpen(false))}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm ${!mobileOpen ? "bg-fog text-ink" : "text-mist hover:bg-ink-3 hover:text-fog"}`}
          >
            Map
          </button>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => (setPanel(t.id), setMobileOpen(true), setMenuOpen(false))}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${mobileOpen && panel === t.id ? "bg-fog text-ink" : "text-mist hover:bg-ink-3 hover:text-fog"}`}
            >
              {t.label}
            </button>
          ))}
          {!isNew && (
            <button onClick={() => (setMenuOpen(false), void share())} className="w-full rounded-lg px-3 py-2 text-left text-sm text-mist hover:bg-ink-3 hover:text-fog">
              {canShare ? "Share this view" : "Share this view (Pro)"}
            </button>
          )}
          {!isNew && hasEvents && (
            <button onClick={startNote} className="w-full rounded-lg px-3 py-2 text-left text-sm text-mist hover:bg-ink-3 hover:text-fog">
              {!user ? "Sign in to add notes" : pro ? "Add a note" : "Add a note (Pro)"}
            </button>
          )}
          {!isNew && hasEvents && exportShare?.brief && (
            <div className="px-1 py-1">
              <ExportBriefButton datasetId={dataset.id} brief={exportShare.brief} citationFlags={exportShare.citationFlags} via={shared?.id ?? null} />
            </div>
          )}
          {noteCount > 0 && (
            <button onClick={() => (setNotesOn((v) => !v), setMenuOpen(false))} className="w-full rounded-lg px-3 py-2 text-left text-sm text-mist hover:bg-ink-3 hover:text-fog">
              {notesOn ? "Hide" : "Show"} notes ({noteCount})
            </button>
          )}
          {studio && dirty && (
            <button onClick={() => (save(), setMenuOpen(false))} disabled={saving} className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-glow">
              {saving ? "Saving" : "Save"}
            </button>
          )}
        </div>
      )}

      {/* Phones: an always-visible switch between the map and the panel. */}
      {tabs.length > 0 && (
        <div className="absolute left-1/2 top-16 z-40 -translate-x-1/2 md:hidden">
          <div role="tablist" aria-label="Show" className="flex rounded-full border border-line bg-ink/95 p-1 text-sm font-semibold shadow-[0_8px_24px_-10px_rgba(15,23,42,0.35)] backdrop-blur">
            <button
              role="tab"
              aria-selected={!mobileOpen}
              onClick={() => setMobileOpen(false)}
              className={`rounded-full px-5 py-1.5 transition ${!mobileOpen ? "bg-glow text-ink" : "text-mist hover:text-fog"}`}
            >
              Map
            </button>
            <button
              role="tab"
              aria-selected={mobileOpen}
              onClick={() => (!studio && !isNew && setPanel("chat"), setMobileOpen(true), setSelectedId(null))}
              className={`rounded-full px-5 py-1.5 transition ${mobileOpen ? "bg-glow text-ink" : "text-mist hover:text-fog"}`}
            >
              {studio ? "Studio" : "Summary"}
            </button>
          </div>
        </div>
      )}

      {/* Caption, the demo intro, the shared-view chip and the note hint, stacked under the bar */}
      {(caption || demoBrief || shared || placing) && (
        <div className={`pointer-events-none absolute top-[7rem] z-10 flex -translate-x-1/2 flex-col items-center gap-2 md:top-16 ${wide && panelOpen ? "left-[calc((100%-412px)/2)]" : "left-1/2"}`}>
          {demoBrief && !caption && (
            <div className="hidden max-w-[min(36rem,calc(100vw-2rem))] rounded-full border border-line bg-ink/90 px-4 py-1.5 text-center text-sm text-mist shadow-sm backdrop-blur md:block">
              Sample Chicago property. Click a finding to open the page and quote it came from.
            </div>
          )}
          {caption && <div className="rounded-full border border-glow/40 bg-ink/85 px-4 py-1.5 text-sm text-fog backdrop-blur">{caption}</div>}
          {placing && <div className="rounded-full bg-amber-200 px-4 py-1.5 text-sm font-medium text-slate-900 shadow">Click the map where the note belongs · Esc to cancel</div>}
          {shared &&
            (pinned ? (
              <div className="rounded-full border border-line bg-ink/90 px-4 py-1.5 text-xs text-mist shadow-sm backdrop-blur">
                Shared view{shared.by ? ` from ${shared.by}` : ""} · move the map or timeline to explore
              </div>
            ) : (
              <button onClick={restore} className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-glow/50 bg-ink/95 px-4 py-1.5 text-sm font-medium text-glow shadow-sm backdrop-blur hover:bg-glow/10">
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5V5h2.5" />
                </svg>
                Back to shared view
              </button>
            ))}
        </div>
      )}
      {!wide && shareUrl && (
        <div ref={shareRef} className="absolute inset-x-3 top-16 z-50">
          <SharePopover url={shareUrl} copied={copied} onCopied={() => setCopied(true)} />
        </div>
      )}

      {(studio || parcel || esa) && (
        <div className={`absolute z-20 flex max-h-[42vh] flex-col gap-2 overflow-auto ${wide && selected ? "left-[392px]" : "left-3"} top-[7.25rem] md:top-16`}>
          <TargetParcelPanel
            parcel={parcel}
            stored={Boolean(storedParcel)}
            editable={studio && editable && !isNew}
            camera={camera}
            rings={rings}
            onRings={setRings}
            onSave={saveParcel}
            saving={parcelSaving}
            error={parcelError}
          />
          {esa && hasEvents && <EsaFilters events={dataset.events} filter={filter} onFilter={applyEsaFilter} />}
          {selectedHit && selected && (
            <div className="pointer-events-none w-[min(100%,320px)] rounded-xl border border-line bg-ink/90 px-3 py-2 text-xs text-fog shadow-lg backdrop-blur">
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: selectedHit.color }} />
              {selectedHit.databaseLabel}
              {selectedHit.miles != null && selectedHit.direction ? ` · ${formatMiles(selectedHit.miles)} ${selectedHit.direction}` : ""}
              <span title={REC_CLASS_HINT[selectedHit.recClass]}>{` · ${REC_CLASS_LABEL[selectedHit.recClass]}`}</span>
            </div>
          )}
          {(dataset.orphans?.length ?? 0) > 0 && (
            <div className="pointer-events-auto w-[min(100%,320px)] rounded-xl border border-line bg-ink/95 p-3 text-xs shadow-lg backdrop-blur">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-dim">Orphan sites</div>
              <ul className="mt-1.5 space-y-1.5">
                {dataset.orphans!.map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className="text-left text-fog hover:text-glow"
                      onClick={() => openCitation({ document: o.sourceFile, page: o.page, table: o.table, section: o.section, quote: o.sourceQuote, docId: o.docId })}
                    >
                      {o.title}
                      {o.page != null ? ` · p. ${o.page}` : ""}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <DetailPanel event={selected} color={markerColor} onClose={() => setSelectedId(null)} onAsk={ask} sources={dataset.sources} />
      {citationViewer}
      {selected && ((user?.org && !shared) || dataset.id === "demo-phase-i") && (
        <PriorFirmFindingsPanel lat={selected.lat} lng={selected.lng} place={selected.place} storyId={dataset.id || undefined} demo={dataset.id === "demo-phase-i"} onCitation={openCitation} />
      )}

      {/* Right panel */}
      <aside
        className={`absolute right-0 top-0 z-20 flex h-full w-[400px] max-w-full flex-col border-l border-line bg-ink/95 pt-[6.75rem] backdrop-blur md:max-w-[92vw] md:pt-14 transition-[translate,visibility] duration-300 ${
          panelOpen ? "translate-x-0" : "invisible translate-x-full"
        }`}
        inert={!panelOpen}
      >
        {tabs.length > 1 && (
          <div className="flex items-stretch border-b border-line" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={panel === t.id}
                onClick={() => setPanel(t.id)}
                className={`-mb-px flex-1 border-b-2 px-3 py-2.5 text-center text-sm outline-none transition focus:outline-none focus-visible:outline-none ${panel === t.id ? "border-glow text-fog" : "border-transparent text-mist hover:text-fog"}`}
              >
                {t.label}
              </button>
            ))}
            <button onClick={() => setMobileOpen(false)} className="px-3 text-dim hover:text-fog md:hidden" aria-label="Show map">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1">
          {!isNew && (
            <div className={panel === "chat" ? "h-full" : "hidden"}>
              <ChatPanel
                dataset={dataset}
                window={win}
                viewBounds={briefBounds}
                filter={filter}
                contexts={contexts}
                onContexts={setEnabledContexts}
                onFocus={focus}
                handleRef={chatRef}
                onBusy={setChatBusy}
                briefInitial={shared?.brief ? { brief: shared.brief, sources: shared.sources ?? [] } : demoBrief ? { brief: demoBrief, sources: [] } : null}
                briefFrozen={pinned || !!demoBrief}
                onBrief={onBrief}
                onCitation={(c: BriefCitation) => openCitation(c)}
                briefKey={briefKey}
                via={shared?.id ?? null}
                researchAllowed={pro}
              />
            </div>
          )}
          {(panel === "sources" || panel === "stories") && studio && (
            <SourcesPanel view={panel === "stories" ? "stories" : "general"} dataset={dataset} isNew={isNew} editable={editable} themeId={themeId} library={library} onChanged={setDataset} superUser={!!user?.superAdmin} me={user?.email ?? null} share={pro || !!user?.superAdmin} canAdd={canAddFiles} />
          )}
          {panel === "look" && studio && !designAllowed && <ProUpsell feature="Map design" detail="Basemap, marker shape and color, and the view every reader opens on." />}
          {panel === "look" && studio && designAllowed && (
            <DesignPanel
              marker={marker}
              onMarker={setMarker}
              themeId={themeId}
              dirty={dirty}
              saving={saving}
              savedAt={savedAt}
              onTheme={setThemeId}
              onSave={save}
              onSaveView={saveView}
              viewSaving={viewSaving}
              viewSavedAt={viewSavedAt}
              hasDefaultView={Boolean(dataset.view)}
            />
          )}
        </div>
      </aside>

      {/* Timeline */}
      {hasEvents && (
      <div ref={timelineRef} className={`pointer-events-none absolute bottom-3 left-3 right-3 z-30 transition-all ${panelOpen ? "hidden md:block md:right-[412px]" : ""}`}>
        <Timeline
          events={events}
          color={markerColor}
          range={range}
          window={win}
          period={period}
          selectedId={selectedId}
          onSelect={(id) => setSelectedId(id)}
          onWindow={(w) => (setWin(w), unpin())}
          onPeriod={(p) => (setPeriod(p), unpin())}
        />
      </div>
      )}
      {/* The one chat input, above the timeline; on phones it docks at the
          bottom of the Intelligence panel while that is open. */}
      {!isNew && (
        <AskBar
          onAsk={ask}
          onStop={() => chatRef.current?.stop()}
          busy={chatBusy}
          bottom={!hasEvents || (!wide && mobileOpen) ? 12 : timelineH + 8}
          ready={!hasEvents || timelineH > 0}
          placeholder="Ask anything about this map"
        />
      )}
      {isNew && !panelOpen && (
        <div className="pointer-events-none absolute inset-x-0 bottom-10 z-10 text-center text-sm text-mist">Open Sources from the menu to drop the files for this story.</div>
      )}
    </div>
  );
}

function SharePopover({ url, copied, onCopied }: { url: string; copied: boolean; onCopied: () => void }) {
  if (url === "error") {
    return <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-line bg-ink p-3 text-sm text-mist shadow-2xl max-md:static max-md:w-auto">Could not create the link. Try again.</div>;
  }
  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-[340px] rounded-xl border border-line bg-ink p-3 shadow-2xl max-md:static max-md:w-auto">
      <div className="text-sm font-semibold text-fog">{copied ? "Link copied" : "Link to this view"}</div>
      <p className="mt-1 text-xs leading-relaxed text-mist">Opens with this map area, time window and briefing. The view updates when the reader moves the map or the timeline.</p>
      <div className="mt-2.5 flex items-center gap-2">
        <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 rounded-lg border border-line bg-ink-2 px-2.5 py-1.5 font-mono text-[11px] text-fog outline-none" />
        <button
          onClick={() => void navigator.clipboard.writeText(url).then(onCopied, () => {})}
          className="shrink-0 rounded-lg bg-glow px-3 py-1.5 text-xs font-semibold text-ink hover:opacity-90"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function ProUpsell({ feature, detail }: { feature: string; detail: string }) {
  return (
    <div className="p-5">
      <div className="rounded-2xl border border-glow/40 bg-glow/5 p-5">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-glow px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">Pro</span>
          <span className="text-base font-semibold text-fog">{feature}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-mist">{detail}</p>
        <Link href="/pricing" className="mt-4 inline-block rounded-full bg-glow px-4 py-2 text-sm font-semibold text-ink hover:opacity-90">
          See plans
        </Link>
      </div>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M8 2v8M5 5l3-3 3 3M3 9v4h10V9" />
    </svg>
  );
}

function NoteIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M3 2.5h10v7l-3.5 4H3z" />
      <path d="M9.5 13.5v-4h3.5" />
    </svg>
  );
}

function subscribeWide(cb: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function EsaFilters({ events, filter, onFilter }: { events: GeoEvent[]; filter: Filter; onFilter: (next: Filter) => void }) {
  const recs = filter.recClasses ?? null;
  const dbs = filter.databases ?? null;
  const databases = databasesIn(events);

  const toggleRec = (id: RecClass) => {
    const cur = recs ?? [];
    const next = recs == null ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    onFilter({ ...filter, recClasses: next.length ? next : null });
  };
  const toggleDb = (id: string) => {
    const cur = dbs ?? [];
    const next = dbs == null ? [id] : cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    onFilter({ ...filter, databases: next.length ? next : null });
  };

  return (
    <div className="pointer-events-auto w-[min(100%,320px)] rounded-xl border border-line bg-ink/90 p-3 shadow-lg backdrop-blur">
      <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-dim">Risk type</div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        <FilterChip active={recs == null} onClick={() => onFilter({ ...filter, recClasses: null })}>
          All
        </FilterChip>
        {REC_CLASSES.map((id) => (
          <FilterChip key={id} active={recs != null && recs.includes(id)} onClick={() => toggleRec(id)} title={REC_CLASS_HINT[id]}>
            {REC_CLASS_LABEL[id]}
          </FilterChip>
        ))}
      </div>
      {databases.length > 0 && (
        <>
          <div className="mt-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-dim">Database</div>
          <div className="mt-1.5 flex max-h-28 flex-wrap gap-1 overflow-auto">
            <FilterChip active={dbs == null} onClick={() => onFilter({ ...filter, databases: null })}>
              All
            </FilterChip>
            {databases.map((d) => (
              <FilterChip key={d.id} active={dbs != null && dbs.includes(d.id)} onClick={() => toggleDb(d.id)} color={databaseColor(d.id)}>
                {d.label}
                <span className="ml-1 font-mono text-[9px] opacity-70">{d.count}</span>
              </FilterChip>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children, color, title }: { active: boolean; onClick: () => void; children: React.ReactNode; color?: string; title?: string }) {
  return (
    <button onClick={onClick} title={title} className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${active ? "border-glow bg-glow/10 text-fog" : "border-line text-mist hover:text-fog"}`}>
      {color && <span className="mr-1 h-1.5 w-1.5 rounded-full" style={{ background: color }} />}
      {children}
    </button>
  );
}


