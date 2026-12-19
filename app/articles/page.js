"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
    Heading,
    Image as ImageIcon,
    Images,
    Italic,
    Loader2,
    Pencil,
    Plus,
    Send,
    Trash2,
    Upload,
    X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* Accent #D72D43 · hover #E5485D · soft #FF8794 */

// ---------------------------------------------------------------------------
// Constants and page factories (data shape unchanged)
// ---------------------------------------------------------------------------

const LAYOUTS = [
    { id: "cover", name: "Cover", kind: "cover" },
    { id: "title-paragraph", name: "Title + text", kind: "blocks", blockTypes: ["title", "paragraph"] },
    { id: "image-paragraph", name: "Image + text", kind: "blocks", blockTypes: ["image", "paragraph"] },
    { id: "full-image", name: "Full image", kind: "blocks", blockTypes: ["image"] },
    { id: "title-image-paragraph", name: "Title, image + text", kind: "blocks", blockTypes: ["title", "image", "paragraph"] },
    { id: "blank", name: "Blank", kind: "blocks", blockTypes: [] },
];

const FONT_SIZES = [14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64];
const COLOR_SWATCHES = ["#111827", "#ffffff", "#D72D43", "#FF5C72", "#FF8794", "#8C515B", "#575B63"];

const DIALOG = "overflow-hidden border-white/10 bg-[#0D0F14] text-white";
const FIELD =
    "border-white/10 bg-white/[0.03] text-sm text-white placeholder:text-white/30 focus-visible:border-[#D72D43]/60 focus-visible:ring-2 focus-visible:ring-[#D72D43]/20";
const GRADIENT_TEXT = "bg-gradient-to-r from-[#D72D43] to-[#FF7A8A] bg-clip-text text-transparent";

function defaultStyleFor(type) {
    if (type === "title") return { fontSize: 36, fontWeight: 700, fontStyle: "normal", color: "#111827" };
    if (type === "paragraph") return { fontSize: 18, fontWeight: 400, fontStyle: "normal", color: "#374151" };
    return null;
}

function makeBlock(type) {
    return {
        id: crypto.randomUUID(),
        type,
        style: defaultStyleFor(type),
        ...(type === "title" && { text: "" }),
        ...(type === "paragraph" && { text: "" }),
        ...(type === "image" && { src: "" }),
    };
}

function makePageFromLayout(layout) {
    if (layout.kind === "cover") {
        return {
            id: crypto.randomUUID(),
            layout: "cover",
            coverImage: "",
            title: "",
            subtitle: "",
            titleStyle: { fontSize: 48, fontWeight: 700, fontStyle: "normal", color: "#ffffff" },
            subtitleStyle: { fontSize: 20, fontWeight: 400, fontStyle: "normal", color: "#ffffff" },
        };
    }
    return { id: crypto.randomUUID(), layout: layout.id, blocks: layout.blockTypes.map(makeBlock) };
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// ---------------------------------------------------------------------------
// Editable text (plain text only)
// ---------------------------------------------------------------------------

function EditableText({ as: Tag = "div", value, onChange, onFocus, placeholder, style, className }) {
    const ref = useRef(null);

    useEffect(() => {
        if (ref.current) ref.current.textContent = value || "";
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Tag
            ref={ref}
            contentEditable
            suppressContentEditableWarning
            data-placeholder={placeholder}
            onFocus={onFocus}
            onInput={(e) => onChange(e.currentTarget.textContent)}
            // pasting keeps only the text, so no stray formatting or markup gets into the article
            onPaste={(e) => {
                e.preventDefault();
                document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
            }}
            style={style}
            className={className}
        />
    );
}

function EditablePlaceholderStyles() {
    return (
        <style>{`
            [contenteditable][data-placeholder]:empty::before {
                content: attr(data-placeholder);
                color: #9ca3af;
                pointer-events: none;
            }
        `}</style>
    );
}

const textStyle = (s) => ({
    fontSize: s?.fontSize,
    fontWeight: s?.fontWeight,
    fontStyle: s?.fontStyle,
    color: s?.color,
});

// ---------------------------------------------------------------------------
// Layout picker
// ---------------------------------------------------------------------------

function LayoutPreview({ layout }) {
    if (layout.kind === "cover") {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2A1217] to-[#111217] px-3">
                <div className="h-2 w-2/3 rounded-full bg-white/80" />
                <div className="h-1 w-1/3 rounded-full bg-[#FF8794]/70" />
            </div>
        );
    }

    if (layout.blockTypes.length === 0) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <span className="text-xs text-white/25">Empty</span>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full flex-col justify-center gap-2 px-4">
            {layout.blockTypes.map((type, i) =>
                type === "title" ? (
                    <div key={i} className="h-2.5 w-2/3 rounded-full bg-white/50" />
                ) : type === "image" ? (
                    <div key={i} className="h-7 w-full rounded-md bg-white/[0.08] ring-1 ring-inset ring-white/[0.08]" />
                ) : (
                    <div key={i} className="space-y-1.5">
                        <div className="h-1 w-full rounded-full bg-white/15" />
                        <div className="h-1 w-5/6 rounded-full bg-white/15" />
                        <div className="h-1 w-4/6 rounded-full bg-white/15" />
                    </div>
                )
            )}
        </div>
    );
}

function LayoutPickerModal({ open, onOpenChange, onSelect }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`max-w-3xl ${DIALOG}`}>
                <DialogHeader>
                    <DialogTitle className="text-xl font-medium tracking-tight">
                        Choose a <span className={GRADIENT_TEXT}>page layout.</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                    {LAYOUTS.map((layout) => (
                        <button
                            key={layout.id}
                            type="button"
                            onClick={() => onSelect(layout)}
                            className="group rounded-xl border border-white/[0.08] bg-white/[0.025] p-2 text-left outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D72D43]/40 hover:bg-[#D72D43]/[0.05] focus-visible:ring-2 focus-visible:ring-[#FF8794]"
                        >
                            <div className="h-28 w-full overflow-hidden rounded-lg border border-white/[0.07] bg-[#111217]">
                                <LayoutPreview layout={layout} />
                            </div>
                            <div className="flex items-center justify-between px-1 pb-1 pt-3">
                                <p className="text-sm font-medium text-white/60 transition-colors group-hover:text-white">{layout.name}</p>
                                <ArrowUpRight size={14} className="text-white/20 transition-colors group-hover:text-[#FF8794]" />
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

function CategoryButton({ active, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#FF8794] ${
                active
                    ? "border-[#D72D43]/50 bg-[#D72D43]/15 text-[#FF8794]"
                    : "border-white/10 bg-white/[0.03] text-white/45 hover:border-white/25 hover:text-white"
            }`}
        >
            {children}
        </button>
    );
}

function ImageLibraryModal({ open, onOpenChange, images, loading, onAddImage, onSelectImage, onDeleteImage, targetLabel }) {
    const [urlInput, setUrlInput] = useState("");
    const [categoryInput, setCategoryInput] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [activeCategory, setActiveCategory] = useState("all");

    const categories = Array.from(new Set(images.map((img) => img.category).filter(Boolean)));
    const visibleImages = activeCategory === "all" ? images : images.filter((img) => img.category === activeCategory);

    const handleAddUrl = async () => {
        const trimmed = urlInput.trim();
        if (!trimmed) return;
        setSubmitting(true);
        try {
            await onAddImage({ imageURL: trimmed, name: trimmed, category: categoryInput.trim() || undefined });
            setUrlInput("");
        } finally {
            setSubmitting(false);
        }
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = "";
        if (!files.length) return;
        setSubmitting(true);
        try {
            for (const file of files) {
                const dataUrl = await fileToDataUrl(file);
                await onAddImage({ imageURL: dataUrl, name: file.name, category: categoryInput.trim() || undefined });
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`max-w-4xl ${DIALOG}`}>
                <DialogHeader>
                    <DialogTitle className="text-xl font-medium tracking-tight">
                        Image <span className={GRADIENT_TEXT}>library.</span>
                    </DialogTitle>
                </DialogHeader>

                {targetLabel && (
                    <div className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs text-white/40">
                        Selecting for <span className="text-[#FF8794]">{targetLabel}</span>
                    </div>
                )}

                <div className="space-y-3 border-b border-white/[0.08] pb-5">
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Input
                            className={`h-10 ${FIELD}`}
                            placeholder="Paste an image URL"
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddUrl()}
                            disabled={submitting}
                        />
                        <Input
                            className={`h-10 sm:w-44 ${FIELD}`}
                            placeholder="Category"
                            value={categoryInput}
                            onChange={(e) => setCategoryInput(e.target.value)}
                            disabled={submitting}
                        />
                        <Button
                            type="button"
                            onClick={handleAddUrl}
                            disabled={submitting}
                            className="h-10 shrink-0 rounded-lg bg-[#D72D43] px-4 text-sm font-semibold text-white hover:bg-[#E5485D]"
                        >
                            {submitting ? <Loader2 size={15} className="animate-spin" /> : "Add URL"}
                        </Button>
                    </div>

                    <label
                        className={`flex w-fit items-center gap-2 rounded-lg border border-dashed border-white/15 px-3.5 py-2 text-sm text-white/50 transition-colors hover:border-[#D72D43]/50 hover:bg-[#D72D43]/[0.05] hover:text-white ${
                            submitting ? "pointer-events-none opacity-40" : "cursor-pointer"
                        }`}
                    >
                        <Upload size={15} className="text-[#FF8794]" />
                        Upload from device
                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileUpload} disabled={submitting} />
                    </label>
                </div>

                {categories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        <CategoryButton active={activeCategory === "all"} onClick={() => setActiveCategory("all")}>
                            All
                        </CategoryButton>
                        {categories.map((c) => (
                            <CategoryButton key={c} active={activeCategory === c} onClick={() => setActiveCategory(c)}>
                                {c}
                            </CategoryButton>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="aspect-square animate-pulse rounded-xl bg-white/[0.04]" />
                        ))}
                    </div>
                ) : visibleImages.length === 0 ? (
                    <div className="flex h-48 flex-col items-center justify-center gap-3 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-[#D72D43]/15 text-[#FF8794]">
                            <Images size={20} />
                        </span>
                        <p className="text-sm text-white/40">No images yet. Add one above.</p>
                    </div>
                ) : (
                    <div className="grid max-h-[52vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
                        {visibleImages.map((img) => (
                            <div key={img._id} className="group relative aspect-square overflow-hidden rounded-xl border border-white/[0.08] bg-[#111217]">
                                <button
                                    type="button"
                                    onClick={() => onSelectImage(img)}
                                    className="absolute inset-0 size-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FF8794]"
                                    title={img.name}
                                >
                                    <img
                                        src={img.url}
                                        alt={img.name}
                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/50">
                                        <span className="flex size-10 scale-75 items-center justify-center rounded-full bg-[#D72D43] opacity-0 shadow-[0_0_20px_rgba(215,45,67,0.6)] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                                            <Check className="text-white" size={18} />
                                        </span>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteImage(img._id);
                                    }}
                                    className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white/60 opacity-0 transition-all focus-visible:opacity-100 group-hover:opacity-100 hover:border-[#D72D43] hover:bg-[#D72D43] hover:text-white"
                                    aria-label="Delete image"
                                >
                                    <Trash2 size={12} />
                                </button>

                                {img.category && (
                                    <span className="absolute bottom-2 left-2 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-xs text-white/70">
                                        {img.category}
                                    </span>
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
// Small UI pieces
// ---------------------------------------------------------------------------

function SectionLabel({ children }) {
    return <p className="mb-2.5 text-sm font-medium text-white/50">{children}</p>;
}

function FormatButton({ active, onClick, label, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            aria-pressed={!!active}
            className={`flex h-9 flex-1 items-center justify-center rounded-lg border outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#FF8794] ${
                active
                    ? "border-[#D72D43]/50 bg-[#D72D43]/15 text-[#FF8794]"
                    : "border-white/10 bg-white/[0.03] text-white/45 hover:border-white/25 hover:text-white"
            }`}
        >
            {children}
        </button>
    );
}

function PageNavButton({ onClick, disabled, label, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-white/50 outline-none transition-all hover:border-[#D72D43]/50 hover:bg-[#D72D43]/10 hover:text-white focus-visible:ring-2 focus-visible:ring-[#FF8794] disabled:pointer-events-none disabled:opacity-25"
        >
            {children}
        </button>
    );
}

function CanvasAddButton({ onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-500 transition-all hover:border-[#D72D43]/40 hover:bg-[#D72D43]/[0.05] hover:text-[#D72D43]"
        >
            {children}
        </button>
    );
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

export default function ArticleBuilder() {
    const [article, setArticle] = useState({ title: "", pages: [makePageFromLayout(LAYOUTS[0])] });
    const [currentPageIndex, setCurrentPageIndex] = useState(0);
    const [posting, setPosting] = useState(false);
    const [published, setPublished] = useState(false);

    const [imageLibrary, setImageLibrary] = useState([]);
    const [imageLibraryLoading, setImageLibraryLoading] = useState(false);
    const [libraryOpen, setLibraryOpen] = useState(false);
    const [libraryTarget, setLibraryTarget] = useState(null);

    const [layoutPickerOpen, setLayoutPickerOpen] = useState(false);
    const [activeTarget, setActiveTarget] = useState(null);

    const activePage = article.pages[currentPageIndex];

    // warn before leaving with unpublished work
    const hasContent = useMemo(
        () =>
            !!article.title.trim() ||
            article.pages.some(
                (p) => p.title || p.subtitle || p.coverImage || p.blocks?.some((b) => b.text || b.src)
            ),
        [article]
    );

    useEffect(() => {
        if (!hasContent || published) return;
        const warn = (e) => {
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [hasContent, published]);

    useEffect(() => {
        const fetchLibrary = async () => {
            setImageLibraryLoading(true);
            try {
                const { data } = await axios.get("/api/imagelibrary");
                setImageLibrary(data);
            } catch (error) {
                toast.error(error?.response?.data?.error || "Failed to load image library");
            } finally {
                setImageLibraryLoading(false);
            }
        };
        fetchLibrary();
    }, []);

    // ---- state helpers (one place that rewrites a page, instead of one nested map per action) ----

    const editPage = (pageId, fn) =>
        setArticle((prev) => ({
            ...prev,
            pages: prev.pages.map((page) => (page.id === pageId ? fn(page) : page)),
        }));

    const updatePage = (id, field, value) => editPage(id, (p) => ({ ...p, [field]: value }));

    const updateCoverStyle = (pageId, styleField, field, value) =>
        editPage(pageId, (p) => ({ ...p, [styleField]: { ...p[styleField], [field]: value } }));

    const updateBlock = (pageId, blockId, patch) =>
        editPage(pageId, (p) => ({
            ...p,
            blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, ...patch } : b)),
        }));

    const updateBlockText = (pageId, blockId, text) => updateBlock(pageId, blockId, { text });
    const updateBlockSrc = (pageId, blockId, src) => updateBlock(pageId, blockId, { src });

    const updateBlockStyle = (pageId, blockId, field, value) =>
        editPage(pageId, (p) => ({
            ...p,
            blocks: p.blocks.map((b) => (b.id === blockId ? { ...b, style: { ...b.style, [field]: value } } : b)),
        }));

    const addBlock = (pageId, type) => {
        const block = makeBlock(type);
        editPage(pageId, (p) => ({ ...p, blocks: [...p.blocks, block] }));
        return block;
    };

    const removeBlock = (pageId, blockId) => {
        editPage(pageId, (p) => ({ ...p, blocks: p.blocks.filter((b) => b.id !== blockId) }));
        setActiveTarget((prev) => (prev?.blockId === blockId ? null : prev));
    };

    const removePage = (pageId) => {
        if (article.pages.length <= 1) return;
        setArticle((prev) => ({ ...prev, pages: prev.pages.filter((p) => p.id !== pageId) }));
        setCurrentPageIndex((i) => Math.max(0, Math.min(i, article.pages.length - 2)));
        setActiveTarget(null);
    };

    const createPageFromLayout = (layout) => {
        setArticle((prev) => ({ ...prev, pages: [...prev.pages, makePageFromLayout(layout)] }));
        setLayoutPickerOpen(false);
        setCurrentPageIndex(article.pages.length);
        setActiveTarget(null);
    };

    const goToPage = (index) => setCurrentPageIndex(Math.max(0, Math.min(index, article.pages.length - 1)));

    // ---- formatting context for whichever text is focused ----

    const getActiveStyleContext = () => {
        if (!activeTarget) return null;
        const page = article.pages.find((p) => p.id === activeTarget.pageId);
        if (!page) return null;

        if (activeTarget.kind === "coverTitle") {
            return { style: page.titleStyle, set: (f, v) => updateCoverStyle(page.id, "titleStyle", f, v) };
        }
        if (activeTarget.kind === "coverSubtitle") {
            return { style: page.subtitleStyle, set: (f, v) => updateCoverStyle(page.id, "subtitleStyle", f, v) };
        }
        const block = page.blocks?.find((b) => b.id === activeTarget.blockId);
        if (!block) return null;
        return { style: block.style, set: (f, v) => updateBlockStyle(page.id, block.id, f, v) };
    };

    const ctx = getActiveStyleContext();

    // ---- image library ----

    const openLibraryFor = (target) => {
        setLibraryTarget(target);
        setLibraryOpen(true);
    };

    const addImageToLibrary = async ({ imageURL, name, category }) => {
        try {
            const { data } = await axios.post("/api/imagelibrary", { imageURL, name, category });
            setImageLibrary((prev) => [data, ...prev]);
        } catch (error) {
            toast.error(error?.response?.data?.error || "Failed to upload image");
        }
    };

    const deleteImageFromLibrary = async (imageId) => {
        const previous = imageLibrary;
        setImageLibrary((prev) => prev.filter((img) => img._id !== imageId));
        try {
            await axios.delete(`/api/imagelibrary/${imageId}`);
        } catch (error) {
            setImageLibrary(previous);
            toast.error(error?.response?.data?.error || "Failed to delete image");
        }
    };

    const handleSelectImage = (image) => {
        if (!libraryTarget) return;
        if (libraryTarget.mode === "cover") updatePage(libraryTarget.pageId, "coverImage", image.url);
        if (libraryTarget.mode === "block") updateBlockSrc(libraryTarget.pageId, libraryTarget.blockId, image.url);
        setLibraryOpen(false);
        setLibraryTarget(null);
    };

    const handleInsertImage = () => {
        if (!activePage) return;
        if (activePage.layout === "cover") {
            openLibraryFor({ mode: "cover", pageId: activePage.id });
            return;
        }
        const block = addBlock(activePage.id, "image");
        openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id });
    };

    const handlePost = async () => {
        if (!article.title.trim()) {
            toast.error("Give your article a title before posting");
            return;
        }
        setPosting(true);
        try {
            const { data } = await axios.post("/api/article", { title: article.title, pages: article.pages });
            toast.success("Article posted");
            setPublished(true);
            return data;
        } catch (error) {
            toast.error(error?.response?.data?.error || error.message || "Failed to post article");
        } finally {
            setPosting(false);
        }
    };

    const focusTarget = (target) => () => setActiveTarget(target);

    return (
        <div className="relative min-h-[calc(100vh-7rem)] text-white">
            <EditablePlaceholderStyles />

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <motion.div
                    animate={{ x: [0, -30, 0], y: [0, 24, 0] }}
                    transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-32 -top-32 size-[30rem] rounded-full blur-[130px]"
                    style={{ background: "radial-gradient(circle, rgba(215,45,67,0.14), transparent 68%)" }}
                />
            </div>

            <div className="relative">
                {/* header */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 flex flex-col justify-between gap-5 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-end"
                >
                    <div>
                        <p className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-white/60 sm:text-sm">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#D72D43] opacity-60 motion-reduce:hidden" />
                                <span className="relative inline-flex size-2 rounded-full bg-[#D72D43]" />
                            </span>
                            Content studio
                        </p>
                        <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                            Article <span className={GRADIENT_TEXT}>builder.</span>
                        </h1>
                        <p className="mt-2 text-sm text-white/40">Build, format and publish compliance content.</p>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-white/55">
                            <span className="font-medium text-white">{article.pages.length}</span>{" "}
                            {article.pages.length === 1 ? "page" : "pages"}
                        </span>
                        {hasContent && !published && (
                            <span className="flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-amber-300">
                                <span className="size-1.5 animate-pulse rounded-full bg-amber-300" />
                                Not published
                            </span>
                        )}
                    </div>
                </motion.div>

                <div className="grid min-h-0 grid-cols-1 gap-5 xl:grid-cols-[290px_minmax(0,1fr)]">
                    {/* left panel */}
                    <aside className="flex h-auto flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] xl:h-[calc(100vh-13rem)]">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <p className="text-sm font-medium text-white">Editor</p>
                                <p className="mt-0.5 text-xs text-white/40">Article controls</p>
                            </div>
                            <span className="flex size-8 items-center justify-center rounded-lg bg-[#D72D43]/15 text-[#FF8794]">
                                <Pencil size={14} />
                            </span>
                        </div>

                        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                            <div>
                                <label htmlFor="article-title" className="mb-2 block text-sm font-medium text-white/50">
                                    Article title
                                </label>
                                <Input
                                    id="article-title"
                                    value={article.title}
                                    onChange={(e) => setArticle((prev) => ({ ...prev, title: e.target.value }))}
                                    placeholder="Enter article title"
                                    className={`h-10 rounded-lg ${FIELD}`}
                                />
                            </div>

                            <div className="h-px bg-white/[0.06]" />

                            <div>
                                <SectionLabel>Insert</SectionLabel>
                                <Button
                                    type="button"
                                    onClick={handleInsertImage}
                                    className="h-10 w-full justify-start rounded-lg border border-white/10 bg-white/[0.03] text-sm text-white/70 shadow-none hover:border-[#D72D43]/50 hover:bg-[#D72D43]/10 hover:text-white"
                                >
                                    <Images size={15} className="mr-2 text-[#FF8794]" />
                                    Image library
                                </Button>
                            </div>

                            <div className="h-px bg-white/[0.06]" />

                            <div>
                                <SectionLabel>Text formatting</SectionLabel>
                                <div
                                    className={!ctx ? "pointer-events-none opacity-30" : ""}
                                    title={!ctx ? "Click into a title or paragraph to format it" : undefined}
                                >
                                    <select
                                        value={ctx?.style?.fontSize ?? 16}
                                        onChange={(e) => ctx?.set("fontSize", Number(e.target.value))}
                                        aria-label="Font size"
                                        className="mb-2 h-9 w-full rounded-lg border border-white/10 bg-[#111217] px-2 text-sm text-white/70 outline-none focus:border-[#D72D43]/60"
                                    >
                                        {FONT_SIZES.map((size) => (
                                            <option key={size} value={size}>
                                                {size}px
                                            </option>
                                        ))}
                                    </select>

                                    <div className="mb-3 flex gap-2">
                                        <FormatButton
                                            label="Bold"
                                            active={ctx?.style?.fontWeight === 700}
                                            onClick={() => ctx?.set("fontWeight", ctx?.style?.fontWeight === 700 ? 400 : 700)}
                                        >
                                            <Bold size={15} />
                                        </FormatButton>
                                        <FormatButton
                                            label="Italic"
                                            active={ctx?.style?.fontStyle === "italic"}
                                            onClick={() => ctx?.set("fontStyle", ctx?.style?.fontStyle === "italic" ? "normal" : "italic")}
                                        >
                                            <Italic size={15} />
                                        </FormatButton>
                                    </div>

                                    <p className="mb-2 text-xs text-white/35">Color</p>
                                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] p-2.5">
                                        {COLOR_SWATCHES.map((color) => (
                                            <button
                                                key={color}
                                                type="button"
                                                onClick={() => ctx?.set("color", color)}
                                                style={{ backgroundColor: color }}
                                                className={`size-6 rounded-full border transition-transform hover:scale-110 ${
                                                    ctx?.style?.color === color
                                                        ? "ring-2 ring-[#FF8794] ring-offset-2 ring-offset-[#0D0F14]"
                                                        : "border-white/15"
                                                }`}
                                                aria-label={`Set color ${color}`}
                                            />
                                        ))}
                                        <input
                                            type="color"
                                            value={ctx?.style?.color ?? "#111827"}
                                            onChange={(e) => ctx?.set("color", e.target.value)}
                                            className="size-6 cursor-pointer rounded-full border border-white/15 bg-transparent p-0"
                                            title="Custom color"
                                            aria-label="Custom color"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-white/[0.06]" />

                            <div>
                                <SectionLabel>Pages</SectionLabel>
                                <div className="flex items-center justify-between gap-2">
                                    <PageNavButton label="Previous page" onClick={() => goToPage(currentPageIndex - 1)} disabled={currentPageIndex === 0}>
                                        <ChevronLeft size={16} />
                                    </PageNavButton>

                                    <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-2 py-2.5">
                                        {article.pages.map((page, index) => (
                                            <button
                                                key={page.id}
                                                type="button"
                                                onClick={() => goToPage(index)}
                                                aria-label={`Go to page ${index + 1}`}
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    index === currentPageIndex
                                                        ? "w-6 bg-[#D72D43] shadow-[0_0_10px_#D72D43]"
                                                        : "w-1.5 bg-white/20 hover:bg-white/40"
                                                }`}
                                            />
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => setLayoutPickerOpen(true)}
                                            className="ml-1 flex size-5 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/50 transition-colors hover:border-[#D72D43] hover:bg-[#D72D43] hover:text-white"
                                            aria-label="Add page"
                                        >
                                            <Plus size={11} />
                                        </button>
                                    </div>

                                    <PageNavButton
                                        label="Next page"
                                        onClick={() => goToPage(currentPageIndex + 1)}
                                        disabled={currentPageIndex === article.pages.length - 1}
                                    >
                                        <ChevronRight size={16} />
                                    </PageNavButton>
                                </div>
                                <p className="mt-2 text-center text-xs text-white/35">
                                    Page {currentPageIndex + 1} of {article.pages.length}
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/[0.08] p-5">
                            <Button
                                type="button"
                                onClick={handlePost}
                                disabled={posting}
                                className="group h-11 w-full rounded-xl bg-[#D72D43] text-sm font-semibold text-white transition-all hover:bg-[#E5485D] hover:shadow-[0_0_28px_rgba(215,45,67,0.4)] disabled:opacity-50"
                            >
                                {posting ? (
                                    <Loader2 size={15} className="mr-2 animate-spin" />
                                ) : (
                                    <Send size={15} className="mr-2 transition-transform duration-300 group-hover:translate-x-0.5" />
                                )}
                                {posting ? "Publishing" : "Publish article"}
                            </Button>
                        </div>
                    </aside>

                    {/* canvas */}
                    <section className="min-w-0">
                        <div className="relative h-[calc(100vh-13rem)] min-h-[600px] overflow-hidden rounded-2xl border border-white/10 bg-[#101116]">
                            <div className="absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between border-b border-white/[0.08] bg-[#0D0F14]/90 px-4 backdrop-blur-xl">
                                <span className="flex items-center gap-2 text-xs text-white/45">
                                    <span className="size-1.5 rounded-full bg-[#D72D43] shadow-[0_0_8px_#D72D43]" />
                                    Canvas
                                </span>
                                <span className="text-xs text-white/35">Editing page {currentPageIndex + 1}</span>
                            </div>

                            <AnimatePresence mode="wait" initial={false}>
                                {activePage && (
                                    <motion.div
                                        key={activePage.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.18 }}
                                        className="h-full w-full"
                                    >
                                        {activePage.layout === "cover" ? (
                                            <div className="relative h-full w-full pt-11">
                                                {activePage.coverImage ? (
                                                    <img src={activePage.coverImage} alt="" className="absolute inset-0 size-full object-cover" />
                                                ) : (
                                                    <div className="absolute inset-0 bg-gradient-to-br from-[#2A1217] via-[#111217] to-[#0D0F14]" />
                                                )}
                                                <div className="absolute inset-0 bg-black/45" />
                                                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(215,45,67,0.22),transparent_50%)]" />

                                                <div className="absolute left-5 top-16 z-10 flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => openLibraryFor({ mode: "cover", pageId: activePage.id })}
                                                        className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md transition-colors hover:border-[#D72D43] hover:bg-[#D72D43] hover:text-white"
                                                    >
                                                        <Pencil size={12} />
                                                        {activePage.coverImage ? "Change image" : "Add image"}
                                                    </button>
                                                    {activePage.coverImage && (
                                                        <button
                                                            type="button"
                                                            onClick={() => updatePage(activePage.id, "coverImage", "")}
                                                            className="flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/60 backdrop-blur-md transition-colors hover:border-[#D72D43] hover:bg-[#D72D43] hover:text-white"
                                                            aria-label="Remove cover image"
                                                        >
                                                            <X size={13} />
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                                    <div className="pointer-events-auto max-w-3xl px-8 text-center">
                                                        <EditableText
                                                            as="h1"
                                                            value={activePage.title}
                                                            onChange={(text) => updatePage(activePage.id, "title", text)}
                                                            onFocus={focusTarget({ pageId: activePage.id, kind: "coverTitle" })}
                                                            placeholder="Article title"
                                                            style={textStyle(activePage.titleStyle)}
                                                            className="rounded outline-none focus:ring-1 focus:ring-white/40"
                                                        />
                                                        <EditableText
                                                            as="p"
                                                            value={activePage.subtitle}
                                                            onChange={(text) => updatePage(activePage.id, "subtitle", text)}
                                                            onFocus={focusTarget({ pageId: activePage.id, kind: "coverSubtitle" })}
                                                            placeholder="Article subtitle"
                                                            style={textStyle(activePage.subtitleStyle)}
                                                            className="mt-4 rounded outline-none focus:ring-1 focus:ring-white/40"
                                                        />
                                                    </div>
                                                </div>

                                                {article.pages.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removePage(activePage.id)}
                                                        className="absolute right-5 top-16 z-10 flex size-8 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/60 backdrop-blur-md transition-colors hover:border-[#D72D43] hover:bg-[#D72D43] hover:text-white"
                                                        aria-label="Remove page"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="group/page relative h-full overflow-y-auto bg-[#F4F4F2] pt-11">
                                                <div className="mx-auto min-h-full max-w-3xl bg-white px-8 py-12 shadow-[0_0_80px_rgba(0,0,0,0.10)] sm:px-12 lg:px-16">
                                                    {activePage.blocks?.length === 0 && (
                                                        <p className="rounded-xl border border-dashed border-gray-200 py-16 text-center text-sm text-gray-400">
                                                            This page is empty. Add a block below.
                                                        </p>
                                                    )}

                                                    {activePage.blocks?.map((block) => (
                                                        <div key={block.id} className="group/block relative mb-7">
                                                            {block.type === "title" && (
                                                                <EditableText
                                                                    as="h2"
                                                                    value={block.text}
                                                                    onChange={(text) => updateBlockText(activePage.id, block.id, text)}
                                                                    onFocus={focusTarget({ pageId: activePage.id, kind: "block", blockId: block.id })}
                                                                    placeholder="Heading"
                                                                    style={textStyle(block.style)}
                                                                    className="rounded outline-none focus:ring-1 focus:ring-[#D72D43]/30"
                                                                />
                                                            )}

                                                            {block.type === "paragraph" && (
                                                                <EditableText
                                                                    as="p"
                                                                    value={block.text}
                                                                    onChange={(text) => updateBlockText(activePage.id, block.id, text)}
                                                                    onFocus={focusTarget({ pageId: activePage.id, kind: "block", blockId: block.id })}
                                                                    placeholder="Write something…"
                                                                    style={textStyle(block.style)}
                                                                    className="whitespace-pre-wrap rounded leading-8 outline-none focus:ring-1 focus:ring-[#D72D43]/30"
                                                                />
                                                            )}

                                                            {block.type === "image" &&
                                                                (block.src ? (
                                                                    <div className="group/image relative w-full overflow-hidden rounded-xl">
                                                                        <img src={block.src} alt="" className="w-full object-cover" />
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id })}
                                                                            className="absolute inset-0 hidden items-center justify-center gap-2 bg-black/50 text-white group-hover/image:flex"
                                                                        >
                                                                            <Pencil size={16} />
                                                                            <span className="text-sm font-medium">Change image</span>
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openLibraryFor({ mode: "block", pageId: activePage.id, blockId: block.id })}
                                                                        className="flex h-64 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 text-gray-400 transition-colors hover:border-[#D72D43]/40 hover:bg-[#D72D43]/[0.03] hover:text-[#D72D43]"
                                                                    >
                                                                        <ImageIcon size={24} />
                                                                        <span className="text-sm">Choose image</span>
                                                                    </button>
                                                                ))}

                                                            <button
                                                                type="button"
                                                                onClick={() => removeBlock(activePage.id, block.id)}
                                                                className="absolute -right-3 -top-3 hidden size-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm transition-colors group-hover/block:flex hover:border-[#D72D43]/40 hover:text-[#D72D43]"
                                                                aria-label="Remove block"
                                                            >
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                    ))}

                                                    <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-5">
                                                        <span className="mr-1 text-xs font-medium text-gray-400">Add</span>
                                                        <CanvasAddButton onClick={() => addBlock(activePage.id, "title")}>
                                                            <Heading size={13} />
                                                            Title
                                                        </CanvasAddButton>
                                                        <CanvasAddButton onClick={() => addBlock(activePage.id, "image")}>
                                                            <ImageIcon size={13} />
                                                            Image
                                                        </CanvasAddButton>
                                                        <CanvasAddButton onClick={() => addBlock(activePage.id, "paragraph")}>
                                                            <AlignLeft size={13} />
                                                            Paragraph
                                                        </CanvasAddButton>
                                                    </div>
                                                </div>

                                                {article.pages.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removePage(activePage.id)}
                                                        className="absolute right-5 top-16 hidden size-8 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm group-hover/page:flex hover:border-[#D72D43]/40 hover:text-[#D72D43]"
                                                        aria-label="Remove page"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </section>
                </div>
            </div>

            <ImageLibraryModal
                open={libraryOpen}
                onOpenChange={setLibraryOpen}
                images={imageLibrary}
                loading={imageLibraryLoading}
                onAddImage={addImageToLibrary}
                onSelectImage={handleSelectImage}
                onDeleteImage={deleteImageFromLibrary}
                targetLabel={libraryTarget?.mode === "cover" ? "Cover image" : libraryTarget ? "Image block" : ""}
            />

            <LayoutPickerModal open={layoutPickerOpen} onOpenChange={setLayoutPickerOpen} onSelect={createPageFromLayout} />
        </div>
    );
}