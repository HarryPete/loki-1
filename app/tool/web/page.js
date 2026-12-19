'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { motion } from "framer-motion"
import { Search, Globe } from "lucide-react"
import ArticleCard from "@/app/components/360/Article"
import { Pill, Badge } from "@/app/components/fints/index"

const Web = () => {
    const [search,   setSearch]   = useState('')
    const [articles, setArticles] = useState([])
    const [loading,  setLoading]  = useState(true)
    const router = useRouter()

    useEffect(() => { getArticles() }, [])

    const getArticles = async () => {
        try {
            const { data } = await axios.get('/api/article')
            setArticles(data.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4))
        } catch {
            setArticles([])
        } finally {
            setLoading(false)
        }
    }

    const handleSearch = () => {
        if (search.trim()) router.push(`/tool/web/search?q=${search}`)
    }

    return (
        <div className="flex flex-col gap-6">

            {/* header */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
                <div className="relative px-6 py-7 sm:px-8 lg:px-10">
                    <Pill className="mb-5">
                        <Globe size={14} className="text-primary" />
                        Web Search · <Badge variant="primary" className="ml-0.5">AML Intelligence</Badge>
                    </Pill>
                    <h1 className="text-h2 text-foreground">Web Search</h1>
                    <p className="mt-3 text-base text-muted-foreground">Search for entities, individuals, and sanction-related intelligence.</p>

                    {/* search bar */}
                    <div className="mt-6 flex w-full max-w-xl gap-2">
                        <div className="relative flex-1">
                            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                                placeholder="Search entities, persons, keywords…"
                                className="w-full rounded-xl border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-90"
                        >
                            Search
                        </button>
                    </div>
                </div>
            </motion.header>

            {/* trending articles */}
            {!loading && articles.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col gap-4"
                >
                    <p className="text-sm font-semibold text-foreground">Trending</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {articles.map(article => (
                            <ArticleCard article={article} key={article._id} />
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    )
}

export default Web
