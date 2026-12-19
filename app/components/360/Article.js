import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowUpRight, CalendarDays } from "lucide-react"

const ArticleCard = ({ article }) => {
    const pathname = usePathname()

    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
            <Link
                href={`/tool/web/fincle/${article._id}`}
                className="group relative flex overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-[0_8px_30px_rgba(0,0,0,0.1)]"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                {/* cover image */}
                <div className="relative h-28 w-36 shrink-0 overflow-hidden">
                    <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                </div>

                {/* content */}
                <div className="flex flex-1 flex-col justify-between p-4">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">{article.title}</p>
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <CalendarDays size={11} />
                            {new Date(article.date).toDateString()}
                        </span>
                        <ArrowUpRight size={14} className="text-muted-foreground transition-colors group-hover:text-primary" />
                    </div>
                </div>
            </Link>
        </motion.div>
    )
}

export default ArticleCard
