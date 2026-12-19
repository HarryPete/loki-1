import { motion } from "framer-motion"

const PartyRow = ({ name, industry, region }) => (
    <div className="grid grid-cols-3 gap-x-4 border-b border-border py-2.5 text-xs last:border-0">
        <p className="text-foreground font-medium">{name}</p>
        <p className="text-muted-foreground">{industry}</p>
        <p className="text-muted-foreground">{region}</p>
    </div>
)

const Section = ({ title, items }) => (
    <div>
        <div className="grid grid-cols-3 gap-x-4 px-5 py-2 bg-muted/40 border-b border-border">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{title}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Industry</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Region</p>
        </div>
        <div className="px-5">
            {items.length > 0
                ? items.map((item, i) => <PartyRow key={i} name={item.name} industry={item.industry} region={item.region} />)
                : <p className="text-xs text-muted-foreground italic py-4">None on record</p>
            }
        </div>
    </div>
)

const MOA = ({ account }) => (
    <motion.div
        className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
        {/* header bar */}
        <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
            <p className="text-xs font-bold text-foreground tracking-widest uppercase">Memorandum of Association</p>
            <span className="text-[10px] text-muted-foreground">{account.entityDetails.name}</span>
        </div>

        <Section title="Buyers"  items={account.entityDetails.buyers} />
        <Section title="Sellers" items={account.entityDetails.sellers} />
    </motion.div>
)

export default MOA
