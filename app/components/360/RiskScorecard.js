import { motion } from "framer-motion"

const RiskScorecard = ({ account }) => {
    const e = account.entityDetails
    const score = Math.floor((e.industryRating + e.productRating + e.regionRating) / 3)
    const level = score >= 7 ? { label: 'High', color: 'text-red-500', bg: 'bg-red-500/10' }
                : score >= 4 ? { label: 'Medium', color: 'text-yellow-500', bg: 'bg-yellow-500/10' }
                :              { label: 'Low', color: 'text-green-500', bg: 'bg-green-500/10' }

    const ratings = [
        { label: 'Industry Rating', value: e.industryRating, max: 10 },
        { label: 'Product Rating',  value: e.productRating,  max: 10 },
        { label: 'Region Rating',   value: e.regionRating,   max: 10 },
    ]

    return (
        <motion.div
            className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* header bar */}
            <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">Risk Score</p>
                <span className={`text-[10px] font-semibold uppercase tracking-widest ${level.color}`}>{level.label} Risk</span>
            </div>

            {/* score + fields */}
            <div className="flex gap-5 p-5">
                {/* score circle */}
                <div className="flex flex-col items-center justify-center shrink-0 gap-1">
                    <div className={`w-16 h-16 rounded-full border-2 border-primary/30 flex items-center justify-center ${level.bg}`}>
                        <span className={`text-2xl font-bold ${level.color}`}>{score}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground">/ 10</p>
                </div>

                {/* detail fields */}
                <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                    {[
                        { label: 'Industry', value: e.industry },
                        { label: 'Product',  value: e.product },
                        { label: 'Region',   value: e.region },
                    ].map(({ label, value }) => (
                        <div key={label} className="border-b border-border pb-2">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{label}</p>
                            <p className="mt-0.5 text-foreground">{value}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* rating bars */}
            <div className="flex flex-col gap-3 px-5 pb-5">
                {ratings.map(({ label, value, max }) => (
                    <div key={label}>
                        <div className="flex justify-between text-[10px] mb-1">
                            <span className="text-muted-foreground uppercase tracking-widest">{label}</span>
                            <span className="text-foreground font-medium">{value} / {max}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-primary/10">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(value / max) * 100}%` }}
                                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                                className={`h-full rounded-full ${level.color === 'text-red-500' ? 'bg-red-500' : level.color === 'text-yellow-500' ? 'bg-yellow-500' : 'bg-green-500'}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>
    )
}

export default RiskScorecard
