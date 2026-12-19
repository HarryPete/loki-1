import Image from 'next/image'
import { User } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { motion } from 'framer-motion'

const Passport = ({data, setShowPassport}) =>
{
    return(
        <motion.div
            className="w-[520px] flex flex-col border border-border rounded-2xl overflow-hidden bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* header bar */}
            <div className="flex items-center justify-between bg-primary/10 px-5 py-3 border-b border-border">
                <p className="text-xs font-bold text-foreground tracking-widest uppercase">Passport Authority</p>
                <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Passport No</p>
                    <p className="text-xs text-foreground font-mono mt-0.5">{data.personalDetails.passportDetails.passportNumber}</p>
                </div>
            </div>

            {/* body */}
            <div className="flex gap-5 p-5">
                {/* photo + signature */}
                <div className="flex flex-col items-center gap-3 shrink-0">
                    <div className="w-16 h-20 flex items-center justify-center bg-muted rounded-lg">
                        <User className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <svg width="80" height="28" viewBox="0 0 120 40" fill="none"><path d="M8 28 C18 10, 24 32, 34 20 C40 12, 44 30, 54 22 C62 16, 64 30, 74 20 C82 12, 86 28, 96 18 C102 12, 108 24, 114 20" stroke="hsl(var(--foreground))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>

                {/* fields grid */}
                <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
                    {[
                        { label: 'First Name',     value: data.personalDetails.firstname },
                        { label: 'Last Name',      value: data.personalDetails.lastname },
                        { label: 'Date of Birth',  value: new Date(data.personalDetails.dateOfBirth).toLocaleDateString() },
                        { label: 'Country',        value: data.personalDetails.passportDetails.countryOfIssue },
                        { label: 'Date of Issue',  value: new Date(data.personalDetails.passportDetails.dateOfIssue).toLocaleDateString() },
                        { label: 'Date of Expiry', value: new Date(data.personalDetails.passportDetails.dateOfExpiry).toLocaleDateString() },
                    ].map(({ label, value }) => (
                        <div key={label} className="border-b border-border pb-2">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{label}</p>
                            <p className="mt-0.5 text-foreground">{value}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* MRZ strip */}
            <div className="px-5 py-3 bg-muted/40 border-t border-border font-mono text-[10px] text-muted-foreground leading-5">
                <p>{`P<${data.personalDetails.firstname.toUpperCase()}<${data.personalDetails.lastname.toUpperCase()}<<<<<<<<<<<<<<<<<<<`}</p>
                <p>{'L898902C36UTO740159<<<<<<<<<<<<<<06'}</p>
            </div>
        </motion.div>
    )
}

export default Passport
