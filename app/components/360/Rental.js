import { motion } from 'framer-motion'

const Rental = ({ data }) => {
    const p = data.personalDetails
    const addr = p.rentalDetails.address
    const addrStr = `${addr.street}, ${addr.city}, ${addr.state}, ${addr.country} - ${addr.zipcode}`

    return (
        <motion.div
            className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* header bar */}
            <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">Rent Agreement</p>
                <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Term</p>
                    <p className="text-xs text-foreground mt-0.5">
                        {new Date(p.rentalDetails.startDate).toLocaleDateString()} — {new Date(p.rentalDetails.endDate).toLocaleDateString()}
                    </p>
                </div>
            </div>

            {/* key fields */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-5 text-xs">
                <div className="border-b border-border pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Tenant</p>
                    <p className="mt-0.5 text-foreground">{p.firstname} {p.lastname}</p>
                </div>
                <div className="border-b border-border pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Monthly Rent</p>
                    <p className="mt-0.5 text-foreground">${p.rentalDetails.monthlyRent}</p>
                </div>
                <div className="col-span-2 border-b border-border pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Property Address</p>
                    <p className="mt-0.5 text-foreground">{addrStr}</p>
                </div>
            </div>

            {/* agreement body */}
            <div className="flex flex-col gap-3 px-5 pb-5 text-xs text-foreground leading-relaxed">
                <p>{`This Rental Agreement is entered into between the landlord and ${p.firstname} ${p.lastname}, the tenant, for the property located at ${addrStr}. The rental term will begin on ${new Date(p.rentalDetails.startDate).toLocaleDateString()} and end on ${new Date(p.rentalDetails.endDate).toLocaleDateString()}.`}</p>
                <p>{`The tenant agrees to pay a monthly rent of $${p.rentalDetails.monthlyRent}, due on the 1st of each month. The tenant is responsible for maintaining the property in good condition and adhering to the terms set by the landlord. Any damages or necessary repairs should be promptly reported.`}</p>
                <p>Additionally, the tenant agrees to comply with all applicable laws and regulations. The landlord reserves the right to inspect the premises with prior notice. In the event of non-payment or breach of terms, the landlord may terminate the agreement as specified by local laws.</p>
            </div>

            {/* signature strip */}
            <div className="flex items-center gap-4 px-5 py-3 bg-muted/40 border-t border-border">
                <svg width="80" height="28" viewBox="0 0 120 40" fill="none"><path d="M8 28 C18 10, 24 32, 34 20 C40 12, 44 30, 54 22 C62 16, 64 30, 74 20 C82 12, 86 28, 96 18 C102 12, 108 24, 114 20" stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <p className="text-xs text-muted-foreground">{p.firstname} {p.lastname}</p>
            </div>
        </motion.div>
    )
}

export default Rental
