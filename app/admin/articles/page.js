"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlignLeft,
  ArrowUpRight,
  Bold,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Heading,
  Image as ImageIcon,
  Images,
  Italic,
  Loader2,
  Maximize2,
  Minimize2,
  Pencil,
  Plus,
  Search,
  Send,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHero, Button, EmptyState, Skeleton } from "@/app/components/fints/Index";
import { FormatTime } from "@/utility/formatTime";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LAYOUTS = [
  { id: "cover",                name: "Cover",              kind: "cover" },
  { id: "title-paragraph",      name: "Title + text",       kind: "blocks", blockTypes: ["title", "paragraph"] },
  { id: "image-paragraph",      name: "Image + text",       kind: "blocks", blockTypes: ["image", "paragraph"] },
  { id: "full-image",           name: "Full image",         kind: "blocks", blockTypes: ["image"] },
  { id: "title-image-paragraph",name: "Title, image + text",kind: "blocks", blockTypes: ["title", "image", "paragraph"] },
  { id: "blank",                name: "Blank",              kind: "blocks", blockTypes: [] },
];

const FONT_SIZES = [14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64];
const COLOR_SWATCHES = ["#111827", "#ffffff", "#D72D43", "#FF5C72", "#FF8794", "#8C515B", "#575B63"];

function defaultStyleFor(type) {
  if (type === "title")     return { fontSize: 36, fontWeight: 700, fontStyle: "normal", color: "#111827" };
  if (type === "paragraph") return { fontSize: 18, fontWeight: 400, fontStyle: "normal", color: "#374151" };
  return null;
}
function makeBlock(type) {
  return {
    id: crypto.randomUUID(),
    type,
    style: defaultStyleFor(type),
    ...(type === "title"     && { text: "" }),
    ...(type === "paragraph" && { text: "" }),
    ...(type === "image"     && { src: "" }),
  };
}
function makePageFromLayout(layout) {
  if (layout.kind === "cover") {
    return {
      id: crypto.randomUUID(), layout: "cover", coverImage: "", title: "", subtitle: "",
      titleStyle:    { fontSize: 48, fontWeight: 700, fontStyle: "normal", color: "#ffffff" },
      subtitleStyle: { fontSize: 20, fontWeight: 400, fontStyle: "normal", color: "#ffffff" },
    };
  }
  return { id: crypto.randomUUID(), layout: layout.id, blocks: layout.blockTypes.map(makeBlock) };
}
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
const textStyle = (s) => ({ fontSize: s?.fontSize, fontWeight: s?.fontWeight, fontStyle: s?.fontStyle, color: s?.color });

// ---------------------------------------------------------------------------
// Shared small components
// ---------------------------------------------------------------------------

function EditablePlaceholderStyles() {
  return (
    <style>{`[contenteditable][data-placeholder]:empty::before{content:attr(data-placeholder);color:#9ca3af;pointer-events:none;}`}</style>
  );
}

function EditableText({ as: Tag = "div", value, onChange, onFocus, placeholder, style, className }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.textContent = value || ""; }, []); // eslint-disable-line
  return (
    <Tag ref={ref} contentEditable suppressContentEditableWarning data-placeholder={placeholder}
      onFocus={onFocus} onInput={(e) => onChange(e.currentTarget.textContent)}
      onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
      style={style} className={className} />
  );
}

// ---------------------------------------------------------------------------
// Layout picker
// ---------------------------------------------------------------------------

function LayoutPreview({ layout }) {
  if (layout.kind === "cover") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/25 via-primary/5 to-card px-4">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="h-2.5 w-3/4 rounded-full bg-foreground/50" />
        <div className="h-1 w-2/5 rounded-full bg-primary/60" />
        <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>
    );
  }
  if (!layout.blockTypes?.length) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5">
        <div className="flex size-8 items-center justify-center rounded-full border border-dashed border-border">
          <Plus size={12} className="text-muted-foreground/40" />
        </div>
        <span className="text-[10px] text-muted-foreground/40">Blank</span>
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col justify-center gap-2.5 px-5">
      {layout.blockTypes.map((type, i) =>
        type === "title" ? (
          <div key={i} className="space-y-1">
            <div className="h-2 w-3/5 rounded-full bg-foreground/45" />
          </div>
        ) : type === "image" ? (
          <div key={i} className="flex h-8 w-full items-center justify-center rounded-md border border-border bg-foreground/[0.04]">
            <ImageIcon size={12} className="text-muted-foreground/30" />
          </div>
        ) : (
          <div key={i} className="space-y-1">
            <div className="h-1 w-full rounded-full bg-foreground/15" />
            <div className="h-1 w-11/12 rounded-full bg-foreground/12" />
            <div className="h-1 w-4/6 rounded-full bg-foreground/10" />
          </div>
        )
      )}
    </div>
  );
}

function LayoutPickerModal({ open, onOpenChange, onSelect }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl border-border bg-card text-foreground">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <DialogHeader>
          <DialogTitle className="text-xl font-medium tracking-tight">
            New <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">page.</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">Choose a starting layout</p>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
          {LAYOUTS.map((layout) => (
            <button key={layout.id} type="button" onClick={() => onSelect(layout)}
              className="group overflow-hidden rounded-2xl border border-border bg-foreground/[0.02] text-left outline-none transition-all hover:border-primary/50 hover:bg-primary/[0.03] hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="h-32 w-full border-b border-border bg-background">
                <LayoutPreview layout={layout} />
              </div>
              <div className="flex items-center justify-between px-3 py-2.5">
                <p className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">{layout.name}</p>
                <ArrowUpRight size={12} className="shrink-0 text-muted-foreground/20 transition-colors group-hover:text-primary-soft" />
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Image library
// ---------------------------------------------------------------------------

function ImageLibraryModal({ open, onOpenChange, images, loading, onAddImage, onSelectImage, onDeleteImage, targetLabel }) {
  const [urlInput, setUrlInput]       = useState("");
  const [categoryInput, setCategoryInput] = useState("");
  const [submitting, setSubmitting]   = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");

  const categories    = Array.from(new Set(images.map((img) => img.category).filter(Boolean)));
  const visibleImages = activeCategory === "all" ? images : images.filter((img) => img.category === activeCategory);

  const handleAddUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try { await onAddImage({ imageURL: trimmed, name: trimmed, category: categoryInput.trim() || undefined }); setUrlInput(""); }
    finally { setSubmitting(false); }
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setSubmitting(true);
    try { for (const file of files) { const dataUrl = await fileToDataUrl(file); await onAddImage({ imageURL: dataUrl, name: file.name, category: categoryInput.trim() || undefined }); } }
    finally { setSubmitting(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl border-border bg-card text-foreground">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

        <div className="flex items-center justify-between gap-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-medium tracking-tight">
              Image <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">library.</span>
            </DialogTitle>
          </DialogHeader>
          {targetLabel && (
            <span className="flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary-soft">
              <Images size={11} /> {targetLabel}
            </span>
          )}
        </div>

        {/* upload row */}
        <div className="rounded-2xl border border-border bg-foreground/[0.02] p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              className="h-9 flex-1 rounded-lg border border-border bg-foreground/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
              placeholder="Paste an image URL…" value={urlInput} onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddUrl()} disabled={submitting} />
            <input
              className="h-9 rounded-lg border border-border bg-foreground/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20 sm:w-36"
              placeholder="Category" value={categoryInput} onChange={(e) => setCategoryInput(e.target.value)} disabled={submitting} />
            <button type="button" onClick={handleAddUrl} disabled={submitting || !urlInput.trim()}
              className="flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition hover:brightness-90 disabled:opacity-40">
              {submitting ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              Add
            </button>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <label className={`flex items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-foreground ${submitting ? "pointer-events-none opacity-40" : "cursor-pointer"}`}>
              <Upload size={12} className="text-primary-soft" /> Upload from device
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} disabled={submitting} />
            </label>
            {submitting && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Loader2 size={11} className="animate-spin" /> Uploading…</span>}
          </div>
        </div>

        {/* category filter */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {["all", ...categories].map((c) => (
              <button key={c} type="button" onClick={() => setActiveCategory(c)}
                className={`rounded-full border px-3 py-1 text-xs font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring ${
                  activeCategory === c ? "border-primary/50 bg-primary/15 text-primary-soft" : "border-border bg-foreground/[0.03] text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                }`}>{c === "all" ? "All" : c}
              </button>
            ))}
          </div>
        )}

        {/* image grid */}
        {loading ? (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square animate-pulse rounded-xl bg-foreground/[0.05]" />
            ))}
          </div>
        ) : visibleImages.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary-soft">
              <Images size={18} />
            </span>
            <p className="text-sm text-muted-foreground">No images yet — add one above.</p>
          </div>
        ) : (
          <div className="grid max-h-[50vh] grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4">
            {visibleImages.map((img) => (
              <div key={img._id} className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-foreground/[0.03]">
                <button type="button" onClick={() => onSelectImage(img)}
                  className="absolute inset-0 size-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary" title={img.name}>
                  <img src={img.url} alt={img.name} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 flex items-center justify-center bg-foreground/0 transition-colors duration-300 group-hover:bg-foreground/50">
                    <span className="flex size-9 scale-75 items-center justify-center rounded-full bg-primary opacity-0 shadow-glow transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                      <Check className="text-white" size={16} />
                    </span>
                  </span>
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); onDeleteImage(img._id); }}
                  className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100 hover:border-primary/50 hover:bg-primary hover:text-white focus-visible:opacity-100"
                  aria-label="Delete image"><Trash2 size={11} /></button>
                {img.category && (
                  <span className="absolute bottom-1.5 left-1.5 rounded-full border border-border/60 bg-card/80 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur-sm">{img.category}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Canvas frame (shared between normal and fullscreen)
// ---------------------------------------------------------------------------

function CanvasFrame({ fullscreen, onToggleFullscreen, currentPageIndex, article, activePage, removePage, addBlock, updatePage, openLibraryFor, updateBlockText, removeBlock, focusTarget, ctx, handleInsertImage, goToPage, onAddPage, onPublish, posting, hasContent, published }) {
  const height = fullscreen ? "h-screen" : "h-[calc(100vh-16rem)] min-h-[600px]";
  return (
    <div className={`relative ${height} overflow-hidden rounded-2xl border border-border bg-muted/30`}>

      {/* ── row 1: topbar ── */}
      <div className="absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-xl">
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" /> Canvas
        </span>
        <div className="flex items-center gap-3">
          {/* page dots */}
          <div className="flex items-center gap-1">
            {article.pages.map((_, i) => (
              <button key={i} type="button" onClick={() => goToPage(i)} aria-label={`Page ${i + 1}`}
                className={`rounded-full transition-all duration-300 ${i === currentPageIndex ? "h-1.5 w-4 bg-primary shadow-glow-sm" : "size-1.5 bg-foreground/25 hover:bg-foreground/50"}`} />
            ))}
          </div>
          <span className="text-xs text-muted-foreground/40">{currentPageIndex + 1} / {article.pages.length}</span>
          {hasContent && !published && (
            <span className="size-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_theme(colors.amber.400)]" title="Unsaved changes" />
          )}
          <button type="button" onClick={onPublish} disabled={posting}
            className="flex h-7 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-white transition hover:brightness-90 hover:shadow-glow disabled:opacity-50">
            <Send size={11} /> Publish
          </button>
          <button type="button" onClick={onToggleFullscreen} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="flex size-7 items-center justify-center rounded-lg border border-border bg-foreground/[0.03] text-muted-foreground transition hover:border-primary/40 hover:text-foreground">
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* ── row 2: toolbar ── */}
      <div className="absolute inset-x-0 top-11 z-20 flex h-10 items-center gap-1 overflow-x-auto border-b border-border bg-card/80 px-3 backdrop-blur-xl">
        {/* format group — onMouseDown preventDefault keeps contenteditable focused */}
        <div className="flex items-center gap-1">
          <select
            value={ctx?.style?.fontSize ?? 16}
            onChange={(e) => ctx?.set("fontSize", Number(e.target.value))}
            disabled={!ctx}
            className="h-7 w-16 shrink-0 rounded-md border border-border bg-background px-1.5 text-xs text-foreground outline-none focus:border-primary/60 disabled:opacity-30">
            {FONT_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ctx?.set("fontWeight", ctx?.style?.fontWeight === 700 ? 400 : 700)}
            disabled={!ctx}
            className={`flex size-7 shrink-0 items-center justify-center rounded-md border text-xs transition disabled:opacity-30 ${ctx?.style?.fontWeight === 700 ? "border-primary/50 bg-primary/15 text-primary-soft" : "border-border bg-foreground/[0.03] text-muted-foreground hover:text-foreground"}`}>
            <Bold size={12} />
          </button>
          <button type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => ctx?.set("fontStyle", ctx?.style?.fontStyle === "italic" ? "normal" : "italic")}
            disabled={!ctx}
            className={`flex size-7 shrink-0 items-center justify-center rounded-md border text-xs transition disabled:opacity-30 ${ctx?.style?.fontStyle === "italic" ? "border-primary/50 bg-primary/15 text-primary-soft" : "border-border bg-foreground/[0.03] text-muted-foreground hover:text-foreground"}`}>
            <Italic size={12} />
          </button>
          <div className={`ml-1 flex shrink-0 items-center gap-1 ${!ctx ? "opacity-30" : ""}`}>
            {COLOR_SWATCHES.map((color) => (
              <button key={color} type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ctx?.set("color", color)}
                disabled={!ctx}
                style={{ backgroundColor: color }}
                className={`size-4 rounded-full border transition-transform hover:scale-110 ${ctx?.style?.color === color ? "ring-2 ring-primary ring-offset-1 ring-offset-card" : "border-border"}`} />
            ))}
            <input type="color" value={ctx?.style?.color ?? "#111827"}
              onMouseDown={(e) => e.preventDefault()}
              onChange={(e) => ctx?.set("color", e.target.value)}
              disabled={!ctx}
              className="size-4 shrink-0 cursor-pointer rounded-full border border-border bg-transparent p-0 disabled:opacity-30" />
          </div>
        </div>
      </div>

      {/* ── left nav arrow ── */}
      {currentPageIndex > 0 && (
        <button type="button" onClick={() => goToPage(currentPageIndex - 1)}
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground shadow-sm backdrop-blur-md transition hover:border-primary/50 hover:bg-card hover:text-foreground"
          aria-label="Previous page">
          <ChevronLeft size={15} />
        </button>
      )}

      {/* ── right nav arrow ── */}
      {currentPageIndex < article.pages.length - 1 && (
        <button type="button" onClick={() => goToPage(currentPageIndex + 1)}
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border bg-card/80 text-muted-foreground shadow-sm backdrop-blur-md transition hover:border-primary/50 hover:bg-card hover:text-foreground"
          aria-label="Next page">
          <ChevronRight size={15} />
        </button>
      )}

      {/* ── add page: bottom-right corner ── */}
      <button type="button" onClick={onAddPage}
        className="absolute bottom-4 right-4 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur-md transition hover:border-primary hover:bg-primary hover:text-white hover:shadow-glow"
        aria-label="Add page">
        <Plus size={15} />
      </button>

      <AnimatePresence mode="wait" initial={false}>
        {activePage && (
          <motion.div key={activePage.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="h-full w-full">
            {activePage.layout === "cover" ? (
              <div className="group/page relative h-full overflow-y-auto bg-[#F4F4F2] pt-[5.25rem]">
                <div className="mx-auto min-h-full max-w-3xl bg-white shadow-[0_0_80px_rgba(0,0,0,0.10)]">

                  {/* cover image strip */}
                  <div className="group/cover relative w-full overflow-hidden bg-gray-100" style={{ minHeight: "220px" }}>
                    {activePage.coverImage
                      ? <img src={activePage.coverImage} alt="" className="w-full object-cover" style={{ maxHeight: "340px" }} />
                      : <div className="flex h-[220px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-gray-50 to-gray-100">
                          <ImageIcon size={28} className="text-gray-300" />
                          <span className="text-xs text-gray-400">No cover image</span>
                        </div>
                    }
                    <div className="absolute inset-0 flex items-end justify-between gap-2 bg-black/0 px-5 pb-3 opacity-0 transition-opacity group-hover/cover:bg-black/20 group-hover/cover:opacity-100">
                      <button type="button" onClick={() => openLibraryFor({ mode: "cover", pageId: activePage.id })}
                        className="flex items-center gap-1.5 rounded-full border border-white/30 bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition hover:bg-primary">
                        <Pencil size={11} />{activePage.coverImage ? "Change" : "Add image"}
                      </button>
                      {activePage.coverImage && (
                        <button type="button" onClick={() => updatePage(activePage.id, "coverImage", "")}
                          className="flex size-7 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-sm transition hover:bg-primary"
                          aria-label="Remove cover image"><X size={12} /></button>
                      )}
                    </div>
                  </div>

                  {/* title + subtitle */}
                  <div className="px-8 pb-12 pt-8 sm:px-12 lg:px-16">
                    <EditableText as="h1" value={activePage.title} onChange={(text) => updatePage(activePage.id, "title", text)}
                      onFocus={focusTarget({ pageId: activePage.id, kind: "coverTitle" })} placeholder="Article title"
                      style={textStyle(activePage.titleStyle)} className="rounded outline-none focus:ring-1 focus:ring-primary/30" />
                    <EditableText as="p" value={activePage.subtitle} onChange={(text) => updatePage(activePage.id, "subtitle", text)}
                      onFocus={focusTarget({ pageId: activePage.id, kind: "coverSubtitle" })} placeholder="Article subtitle"
                      style={textStyle(activePage.subtitleStyle)} className="mt-4 rounded outline-none focus:ring-1 focus:ring-primary/30" />
                  </div>
                </div>

                {article.pages.length > 1 && (
                  <button type="button" onClick={() => removePage(activePage.id)}
                    className="absolute right-5 top-[5.5rem] hidden size-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm group-hover/page:flex hover:border-primary/40 hover:text-primary"
                    aria-label="Remove page"><Trash2 size={13} /></button>
                )}
              </div>
            ) : (
              <div className="group/page relative h-full overflow-y-auto bg-[#F4F4F2] pt-[5.25rem]">
                <div className="mx-auto min-h-full max-w-3xl bg-white px-8 py-12 shadow-[0_0_80px_rgba(0,0,0,0.10)] sm:px-12 lg:px-16">
                  {activePage.blocks?.length === 0 && (
                    <p className="rounded-xl border border-dashed border-gray-200 py-16 text-center text-sm text-gray-400">Empty page — add a block below.</p>
                  )}
                  {activePage.blocks?.map((block) => (
                    <div key={block.id} className="group/block relative mb-7">
                      {block.type === "title" && (
                        <EditableText as="h2" value={block.text} onChange={(text) => updateBlockText(activePage.id, block.id, text)}
                          onFocus={focusTarget({ pageId: activePage.id, kind: "block", blockId: block.id })} placeholder="Heading"
                          style={textStyle(block.style)} className="rounded outline-none focus:ring-1 focus:ring-primary/30" />
                      )}
                      {block.type === "paragraph" && (
                        <EditableText as="p" value={block.text} onChange={(text) => updateBlockText(activePage.id, block.id, text)}
                          onFocus={focusTarget({ pageId: activePage.id, kind: "block", blockId: block.id })} placeholder="Write something…"
                          style={textStyle(block.style)} className="whitespace-pre-wrap rounded leading-8 outline-none focus:ring-1 focus:ring-primary/30" />
                      )}
                      {block.type === "image" && (block.src
                        ? <div className="group/image relative w-full overflow-hidden rounded-xl">
                            <img src={block.src} alt="" className="w-full object-cover" />
                            <button type="button" onClick={() => openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id })}
                              className="absolute inset-0 hidden items-center justify-center gap-2 bg-black/50 text-white group-hover/image:flex">
                              <Pencil size={16} /><span className="text-sm font-medium">Change image</span>
                            </button>
                          </div>
                        : <button type="button" onClick={() => openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id })}
                            className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 text-gray-400 transition-colors hover:border-primary/40 hover:bg-primary/[0.03] hover:text-primary">
                            <ImageIcon size={24} /><span className="text-sm">Choose image</span>
                          </button>
                      )}
                      <button type="button" onClick={() => removeBlock(activePage.id, block.id)}
                        className="absolute -right-3 -top-3 hidden size-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm transition-colors group-hover/block:flex hover:border-primary/40 hover:text-primary"
                        aria-label="Remove block"><Trash2 size={12} /></button>
                    </div>
                  ))}
                  <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-5">
                    <span className="mr-1 text-xs font-medium text-gray-400">Add</span>
                    {[["title", <Heading size={13} />, "Title"], ["image", <ImageIcon size={13} />, "Image"], ["paragraph", <AlignLeft size={13} />, "Paragraph"]].map(([type, icon, label]) => (
                      <button key={type} type="button" onClick={() => addBlock(activePage.id, type)}
                        className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500 transition-all hover:border-primary/40 hover:bg-primary/[0.05] hover:text-primary">
                        {icon}{label}
                      </button>
                    ))}
                  </div>
                </div>
                {article.pages.length > 1 && (
                  <button type="button" onClick={() => removePage(activePage.id)}
                    className="absolute right-5 top-[5.5rem] hidden size-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm group-hover/page:flex hover:border-primary/40 hover:text-primary"
                    aria-label="Remove page"><Trash2 size={13} /></button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Publish modal — shows metadata fields before confirming publish
// ---------------------------------------------------------------------------

function PublishModal({ open, onOpenChange, article, setArticle, onPublish, posting }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border bg-card text-foreground sm:max-w-md">
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <DialogHeader>
          <DialogTitle className="text-lg font-medium tracking-tight">
            Ready to <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">publish?</span>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Article title <span className="text-primary">*</span></label>
            <input value={article.title} onChange={(e) => setArticle((p) => ({ ...p, title: e.target.value }))}
              placeholder="Enter article title"
              className="h-10 w-full rounded-lg border border-border bg-foreground/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20" />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Tag size={11} /> Tags <span className="text-muted-foreground/40">(comma-separated)</span>
            </label>
            <input value={article.tags} onChange={(e) => setArticle((p) => ({ ...p, tags: e.target.value }))}
              placeholder="aml, compliance, kyc"
              className="h-10 w-full rounded-lg border border-border bg-foreground/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20" />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button type="button" onClick={() => onOpenChange(false)} disabled={posting}
              className="flex h-10 flex-1 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-sm text-muted-foreground transition hover:border-foreground/25 hover:text-foreground disabled:opacity-40">
              Cancel
            </button>
            <button type="button" onClick={onPublish} disabled={posting || !article.title.trim()}
              className="group flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white transition-all hover:brightness-90 hover:shadow-glow disabled:opacity-50">
              {posting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} className="transition-transform group-hover:translate-x-0.5" />}
              {posting ? "Publishing…" : "Publish"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Article builder (editor view)
// ---------------------------------------------------------------------------

function ArticleBuilder({ onBack, imageLibrary, imageLibraryLoading, onAddImage, onDeleteImage, onPublished }) {
  const [article, setArticle]         = useState({ title: "", tags: "", pages: [makePageFromLayout(LAYOUTS[0])] });
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [posting, setPosting]         = useState(false);
  const [published, setPublished]     = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryTarget, setLibraryTarget] = useState(null);
  const [layoutPickerOpen, setLayoutPickerOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const activePage = article.pages[currentPageIndex];

  const hasContent = useMemo(() =>
    !!article.title.trim() || article.pages.some((p) => p.title || p.subtitle || p.coverImage || p.blocks?.some((b) => b.text || b.src)),
    [article]);

  useEffect(() => {
    if (!hasContent || published) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasContent, published]);

  const editPage   = (pageId, fn) => setArticle((prev) => ({ ...prev, pages: prev.pages.map((p) => p.id === pageId ? fn(p) : p) }));
  const updatePage = (id, field, value) => editPage(id, (p) => ({ ...p, [field]: value }));
  const updateCoverStyle = (pageId, sf, f, v) => editPage(pageId, (p) => ({ ...p, [sf]: { ...p[sf], [f]: v } }));
  const updateBlock = (pageId, blockId, patch) => editPage(pageId, (p) => ({ ...p, blocks: (p.blocks ?? []).map((b) => b.id === blockId ? { ...b, ...patch } : b) }));
  const updateBlockText  = (pageId, blockId, text) => updateBlock(pageId, blockId, { text });
  const updateBlockSrc   = (pageId, blockId, src)  => updateBlock(pageId, blockId, { src });
  const updateBlockStyle = (pageId, blockId, f, v) => editPage(pageId, (p) => ({ ...p, blocks: (p.blocks ?? []).map((b) => b.id === blockId ? { ...b, style: { ...b.style, [f]: v } } : b) }));

  const addBlock = (pageId, type) => {
    const block = makeBlock(type);
    editPage(pageId, (p) => ({ ...p, blocks: [...(p.blocks ?? []), block] }));
    return block;
  };
  const removeBlock = (pageId, blockId) => {
    editPage(pageId, (p) => ({ ...p, blocks: (p.blocks ?? []).filter((b) => b.id !== blockId) }));
    setActiveTarget((prev) => prev?.blockId === blockId ? null : prev);
  };
  const removePage = (pageId) => {
    if (article.pages.length <= 1) return;
    setArticle((prev) => ({ ...prev, pages: prev.pages.filter((p) => p.id !== pageId) }));
    setCurrentPageIndex((i) => Math.max(0, Math.min(i, article.pages.length - 2)));
    setActiveTarget(null);
  };
  const createPageFromLayout = (layout) => {
    setArticle((prev) => {
      const updated = [...prev.pages, makePageFromLayout(layout)];
      setCurrentPageIndex(updated.length - 1);
      return { ...prev, pages: updated };
    });
    setLayoutPickerOpen(false);
    setActiveTarget(null);
  };
  const goToPage = (index) => setCurrentPageIndex(Math.max(0, Math.min(index, article.pages.length - 1)));

  const getActiveStyleContext = () => {
    if (!activeTarget) return null;
    const page = article.pages.find((p) => p.id === activeTarget.pageId);
    if (!page) return null;
    if (activeTarget.kind === "coverTitle")    return { style: page.titleStyle,    set: (f, v) => updateCoverStyle(page.id, "titleStyle", f, v) };
    if (activeTarget.kind === "coverSubtitle") return { style: page.subtitleStyle, set: (f, v) => updateCoverStyle(page.id, "subtitleStyle", f, v) };
    const block = page.blocks?.find((b) => b.id === activeTarget.blockId);
    if (!block) return null;
    return { style: block.style, set: (f, v) => updateBlockStyle(page.id, block.id, f, v) };
  };
  const ctx = getActiveStyleContext();

  const openLibraryFor  = (target) => { setLibraryTarget(target); setLibraryOpen(true); };
  const handleSelectImage = (image) => {
    if (!libraryTarget) return;
    if (libraryTarget.mode === "cover") updatePage(libraryTarget.pageId, "coverImage", image.url);
    if (libraryTarget.mode === "block") updateBlockSrc(libraryTarget.pageId, libraryTarget.blockId, image.url);
    setLibraryOpen(false); setLibraryTarget(null);
  };
  const handleInsertImage = () => {
    if (!activePage) return;
    if (activePage.layout === "cover") { openLibraryFor({ mode: "cover", pageId: activePage.id }); return; }
    const block = addBlock(activePage.id, "image");
    openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id });
  };

  const doPublish = async () => {
    setPosting(true);
    try {
      const tags = article.tags.split(",").map((t) => t.trim()).filter(Boolean);
      await axios.post("/api/article", { title: article.title, tags, pages: article.pages });
      toast.success("Article published");
      setPublished(true);
      setPublishModalOpen(false);
      onPublished?.();
    } catch (error) {
      toast.error(error?.response?.data?.error || error.message || "Failed to publish article");
    } finally { setPosting(false); }
  };

  const focusTarget = (target) => () => setActiveTarget(target);

  const canvasProps = {
    article, activePage, currentPageIndex,
    removePage, addBlock, updatePage, openLibraryFor, updateBlockText, removeBlock, focusTarget,
    ctx, handleInsertImage, goToPage,
    onAddPage: () => setLayoutPickerOpen(true),
    onPublish: () => setPublishModalOpen(true),
    posting,
    hasContent,
    published,
  };

  return (
    <div className="relative">
      <EditablePlaceholderStyles />

      {/* normal canvas */}
      {!fullscreen && <CanvasFrame {...canvasProps} fullscreen={false} onToggleFullscreen={() => setFullscreen(true)} />}

      {/* fullscreen overlay — portalled to body to escape stacking contexts */}
      {fullscreen && mounted && createPortal(
        <div className="fixed inset-0 z-[9999] bg-background">
          <CanvasFrame {...canvasProps} fullscreen onToggleFullscreen={() => setFullscreen(false)} />
        </div>,
        document.body
      )}

      <PublishModal open={publishModalOpen} onOpenChange={setPublishModalOpen}
        article={article} setArticle={setArticle} onPublish={doPublish} posting={posting} />
      <ImageLibraryModal open={libraryOpen} onOpenChange={setLibraryOpen} images={imageLibrary} loading={imageLibraryLoading}
        onAddImage={onAddImage} onSelectImage={handleSelectImage} onDeleteImage={onDeleteImage}
        targetLabel={libraryTarget?.mode === "cover" ? "Cover image" : libraryTarget ? "Image block" : ""} />
      <LayoutPickerModal open={layoutPickerOpen} onOpenChange={setLayoutPickerOpen} onSelect={createPageFromLayout} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Article list view
// ---------------------------------------------------------------------------

function ArticleRow({ article, onDelete, index }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`/api/article/${article._id}`);
      onDelete(article._id);
      toast.success("Article deleted");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to delete article");
      setDeleting(false);
    }
  };

  const tags = Array.isArray(article.tags) ? article.tags : [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.35 }}
      className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-5 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]">
      <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{article.title || "Untitled"}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock size={11} className="text-primary" />{FormatTime(article.createdAt)}
            </span>
            <span className="text-xs text-muted-foreground/40">·</span>
            <span className="text-xs text-muted-foreground">{article.pages?.length || 0} {article.pages?.length === 1 ? "page" : "pages"}</span>
            {tags.map((tag) => (
              <span key={tag} className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-xs text-primary-soft">{tag}</span>
            ))}
          </div>
        </div>
        <button onClick={handleDelete} disabled={deleting}
          className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary disabled:opacity-40"
          aria-label="Delete article">
          {deleting ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
        </button>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Page root
// ---------------------------------------------------------------------------

export default function AdminArticles() {
  const [mode, setMode]             = useState("list"); // "list" | "create"
  const [articles, setArticles]     = useState([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [search, setSearch]         = useState("");

  const [imageLibrary, setImageLibrary]             = useState([]);
  const [imageLibraryLoading, setImageLibraryLoading] = useState(false);

  const fetchArticles = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/article");
      setArticles(data);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load articles");
    } finally { setIsLoading(false); }
  }, []);

  const fetchLibrary = useCallback(async () => {
    setImageLibraryLoading(true);
    try {
      const { data } = await axios.get("/api/imagelibrary");
      setImageLibrary(data);
    } catch (error) {
      toast.error(error?.response?.data?.error || "Failed to load image library");
    } finally { setImageLibraryLoading(false); }
  }, []);

  useEffect(() => { fetchArticles(); fetchLibrary(); }, [fetchArticles, fetchLibrary]);

  const addImageToLibrary = async ({ imageURL, name, category }) => {
    try {
      const { data } = await axios.post("/api/imagelibrary", { imageURL, name, category });
      setImageLibrary((prev) => [data, ...prev]);
    } catch (error) { toast.error(error?.response?.data?.error || "Failed to upload image"); }
  };

  const deleteImageFromLibrary = async (imageId) => {
    const previous = imageLibrary;
    setImageLibrary((prev) => prev.filter((img) => img._id !== imageId));
    try { await axios.delete(`/api/imagelibrary/${imageId}`); }
    catch (error) { setImageLibrary(previous); toast.error(error?.response?.data?.error || "Failed to delete image"); }
  };

  const handleArticleDeleted = (id) => setArticles((prev) => prev.filter((a) => a._id !== id));

  const handlePublished = () => { setMode("list"); fetchArticles(); };

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) =>
      (a.title?.toLowerCase() || "").includes(q) ||
      (a.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [articles, search]);

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
      className="relative mx-auto w-full max-w-[1400px] text-foreground">

      <PageHero
        pill="Content studio"
        title="Article"
        highlight="builder."
        description="Create, manage and publish compliance articles and learning content."
        stat={articles.length > 0 ? { value: articles.length, label: articles.length === 1 ? "article" : "articles" } : null}
        action={
          mode === "list"
            ? <Button arrow onClick={() => setMode("create")}><Plus size={16} />New article</Button>
            : <button onClick={() => setMode("list")}
                className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2.5 text-sm text-muted-foreground transition hover:border-foreground/25 hover:text-foreground">
                <ChevronLeft size={14} /> All articles
              </button>
        }
      />

      <div className="mt-4">
        <AnimatePresence mode="wait">
          {mode === "list" ? (
            <motion.div key="list" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              {/* search */}
              <div className="relative mb-5 max-w-sm">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles or tags…"
                  className="h-10 w-full rounded-xl border border-border bg-foreground/[0.03] pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/40 outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-primary/20" />
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
                </div>
              ) : filteredArticles.length === 0 ? (
                <EmptyState icon={FileText} title={search ? "No articles match" : "No articles yet"}
                  description={search ? "Try a different search term." : "Create your first compliance article."}
                  action={!search && <Button onClick={() => setMode("create")}><Plus size={15} />New article</Button>} />
              ) : (
                <div className="space-y-3">
                  {filteredArticles.map((article, i) => (
                    <ArticleRow key={article._id} article={article} onDelete={handleArticleDeleted} index={i} />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="create" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              <ArticleBuilder
                onBack={() => setMode("list")}
                imageLibrary={imageLibrary}
                imageLibraryLoading={imageLibraryLoading}
                onAddImage={addImageToLibrary}
                onDeleteImage={deleteImageFromLibrary}
                onPublished={handlePublished}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.main>
  );
}
