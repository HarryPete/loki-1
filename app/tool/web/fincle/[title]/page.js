'use client'

import axios from "axios"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { motion } from "framer-motion"
import { CalendarDays, Tag } from "lucide-react"
import { Pill } from "@/app/components/fints/index"

const ArticlePage = () => {
    const [loading, setLoading] = useState(true)
    const [article, setArticle] = useState(null)
    const path = usePathname()
    const id = path.split('/')[4]

    useEffect(() => { getArticle() }, [])

    async function getArticle() {
        try {
            const { data } = await axios.get(`/api/tool/article/${id}`)
            setArticle(data)
        } catch (error) {
            toast.error(error?.message ?? 'Failed to load article')
        } finally {
            setLoading(false)
        }
    }

    if (loading) return null
    if (!article) return (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <p className="text-sm font-medium text-foreground">Article not found</p>
            <p className="text-xs text-muted-foreground">The article may have been removed or the link is incorrect.</p>
        </div>
    )

    return (
        <div className="flex flex-col gap-8">

            {/* cover image */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-64 overflow-hidden rounded-3xl border border-border"
            >
                <Image
                    src={article.coverImage}
                    alt={article.title}
                    fill
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </motion.div>

            {/* header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-4"
            >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays size={12} />
                    {new Date(article.date).toDateString()}
                </div>
                <h1 className="text-3xl font-bold leading-snug text-foreground">{article.title}</h1>

                {/* keywords */}
                {article.keywords && (
                    <div className="flex flex-wrap gap-2">
                        {article.keywords.split(' ').map((key, i) => (
                            <span key={i} className="flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary">
                                <Tag size={9} />{key}
                            </span>
                        ))}
                    </div>
                )}
            </motion.div>

            {/* body */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-6"
            >
                <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6">
                    <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                    <p className="text-sm leading-relaxed text-foreground">{article.introduction}</p>
                </div>

                <p className="text-sm leading-loose text-foreground">{article.body}</p>

                {article.footer && (
                    <div className="rounded-2xl border border-border bg-muted/40 p-5">
                        <p className="text-xs leading-relaxed text-muted-foreground italic">{article.footer}</p>
                    </div>
                )}
            </motion.div>

        </div>
    )
}

export default ArticlePage
