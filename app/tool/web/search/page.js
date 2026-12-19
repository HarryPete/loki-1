'use client'

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import Fuse from "fuse.js"
import Link from "next/link"
import { motion } from "framer-motion"
import { Search, CalendarDays, FileText, ArrowUpRight } from "lucide-react"

const SearchPage = () => {
    const params  = useSearchParams()
    const router  = useRouter()
    const query   = params.get('q') || ''

    const [search,   setSearch]   = useState(query)
    const [articles, setArticles] = useState(null)
    const [loading,  setLoading]  = useState(!!query)

    useEffect(() => { if (query) getArticles() }, [query])

    async function getArticles() {
        try {
            const { data } = await axios.get('/api/tool/article')
            const fuse = new Fuse(data, { keys: ['title', 'introduction', 'keywords', 'body', 'footer'], threshold: 0.3 })
            const results = fuse.search(query).map(r => r.item)
            setArticles(results.length > 0 ? results : [])
        } catch {
            setArticles([])
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = () => {
        if (search.trim()) router.push(`/tool/web/search?q=${search.trim()}`)
    }

    return (
        <div className="flex flex-col gap-6">

            {/* search bar */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex gap-2"
            >
                <div className="relative flex-1">
                    <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                        placeholder="Search entities, persons, keywords…"
                        className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                </div>
                <button
                    onClick={handleSearch}
                    className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:brightness-90"
                >
                    Search
                </button>
            </motion.div>

            {/* meta */}
            {articles && query && (
                <p className="text-xs text-muted-foreground">
                    {articles.length} result{articles.length !== 1 ? 's' : ''} for <span className="font-medium text-foreground">"{query}"</span>
                </p>
            )}

            {/* loading */}
            {loading && (
                <div className="flex flex-col gap-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-20 animate-pulse rounded-2xl border border-border bg-card" />
                    ))}
                </div>
            )}

            {/* results */}
            {!loading && articles && articles.length > 0 && (
                <div className="flex flex-col gap-3">
                    {articles.map((article, i) => (
                        <motion.div
                            key={article._id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <Link
                                href={`/tool/web/fincle/${article._id}`}
                                className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:border-primary/30 hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
                            >
                                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
                                    <FileText size={14} className="text-primary" />
                                </div>
                                <div className="flex flex-1 flex-col gap-1.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">{article.title}</p>
                                        <ArrowUpRight size={14} className="mt-0.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                                    </div>
                                    <p className="line-clamp-2 text-xs text-muted-foreground">{article.introduction}</p>
                                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <CalendarDays size={11} />
                                        {new Date(article.date).toLocaleDateString()}
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* empty */}
            {!loading && articles && articles.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
                    <Search size={28} className="text-muted-foreground" />
                    <p className="text-sm font-medium text-foreground">No results found</p>
                    <p className="text-xs text-muted-foreground">Try a different keyword or phrase</p>
                </div>
            )}

        </div>
    )
}

const Loader = () => (
    <Suspense fallback={null}>
        <SearchPage />
    </Suspense>
)

export default Loader
