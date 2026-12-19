import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronDown, ChevronUp } from "lucide-react"

const TradeDetails = ({ account }) => {
    const [active, setActive] = useState(null)
    const partners = account.entityDetails.partners

    return (
        <motion.div
            className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* header bar */}
            <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">Trade Licence</p>
                {account.entityDetails.licenceUpdate && (
                    <span className="text-[10px] text-primary font-semibold italic">{account.entityDetails.licenceUpdate}</span>
                )}
            </div>

            {/* partners list */}
            <div className="flex flex-col divide-y divide-border">
                {partners.length > 0 ? partners.map((partner, index) => (
                    <div key={index} className="px-5 py-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-foreground">
                                    {partner.profile.firstname} {partner.profile.lastname}
                                </p>
                                {partner?.description === 'Trustee'
                                    ? <span className="text-[10px] font-semibold text-primary italic">Trustee</span>
                                    : <p className="text-[10px] text-muted-foreground">Equity: {partner.equity}%</p>
                                }
                            </div>
                            <button
                                onClick={() => setActive(prev => prev === index ? null : index)}
                                className="flex items-center gap-1 text-[10px] text-muted-foreground border border-border rounded-lg px-2 py-1 hover:border-primary/40 hover:text-primary transition-colors"
                            >
                                {active === index ? <><ChevronUp size={10} />Less</> : <><ChevronDown size={10} />More</>}
                            </button>
                        </div>
                        <AnimatePresence>
                            {active === index && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="overflow-hidden"
                                >
                                    <div className="mt-2 rounded-xl bg-muted px-3 py-2">
                                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Passport No</p>
                                        <p className="text-xs text-foreground mt-0.5 font-mono">{partner.profile.passportDetails.passportNumber}</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )) : (
                    <p className="text-xs text-muted-foreground italic text-center py-8">No Associates</p>
                )}
            </div>
        </motion.div>
    )
}

export default TradeDetails
