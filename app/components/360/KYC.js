import { motion } from 'framer-motion'

const KYC = ({ data }) => {
    const addr = data.personalDetails.rentalDetails.address
    const fields = [
        { label: 'First Name',     value: data.personalDetails.firstname },
        { label: 'Last Name',      value: data.personalDetails.lastname },
        { label: 'Date of Birth',  value: new Date(data.personalDetails.dateOfBirth).toLocaleDateString() },
        { label: 'Gender',         value: data.personalDetails.gender[0] },
        { label: 'Annual Income',  value: `$${data.personalDetails.annualIncome}` },
        { label: 'Occupation',     value: data.personalDetails.occupation },
        { label: 'Organisation',   value: data.personalDetails?.organisation?.name ?? '—' },
        { label: 'Contact',        value: data.contact },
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
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">KYC</p>
                <span className="text-[10px] font-semibold text-green-500 uppercase tracking-widest">Verified</span>
            </div>

            {/* fields grid */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 p-5 text-xs">
                {fields.map(({ label, value }) => (
                    <div key={label} className="border-b border-border pb-2">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{label}</p>
                        <p className="mt-0.5 text-foreground">{value}</p>
                    </div>
                ))}
                {/* email full-width */}
                <div className="col-span-2 border-b border-border pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Email</p>
                    <p className="mt-0.5 text-foreground">{data.email}</p>
                </div>
                {/* address full-width */}
                <div className="col-span-2 border-b border-border pb-2">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Address</p>
                    <p className="mt-0.5 text-foreground">{`${addr.street}, ${addr.city}, ${addr.state}, ${addr.country} - ${addr.zipcode}`}</p>
                </div>
            </div>

            {/* signature strip */}
            <div className="flex items-center gap-4 px-5 py-3 bg-muted/40 border-t border-border">
                <svg width="80" height="28" viewBox="0 0 120 40" fill="none"><path d="M8 28 C18 10, 24 32, 34 20 C40 12, 44 30, 54 22 C62 16, 64 30, 74 20 C82 12, 86 28, 96 18 C102 12, 108 24, 114 20" stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <p className="text-xs text-muted-foreground">{data.personalDetails.firstname} {data.personalDetails.lastname}</p>
            </div>
        </motion.div>
    )
}

export default KYC
