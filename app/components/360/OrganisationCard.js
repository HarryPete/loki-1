import { motion } from "framer-motion"

const OrganisationCard = ({data}) =>
{

    return(
        <motion.div
            className="w-fit items-center flex flex-col border border-border p-8 rounded-2xl gap-6 bg-card text-foreground"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="flex flex-col gap-2">
                <p className="text-xl font-semibold text-foreground">{data.entityDetails.name}</p>
                <p className="text-muted-foreground">{data.email}</p>
                <p className="text-muted-foreground">{data.contact}</p>
                <p className="text-muted-foreground">{data.entityDetails.address.street +', ' +data.entityDetails.address.city +', ' +data.entityDetails.address.state +', ' +data.entityDetails.address.country +' - ' +data.entityDetails.address.zipcode}</p>
            </div>
            <div className="border border-border w-full rounded-xl flex flex-col items-center p-4">
                <p className="text-xs text-muted-foreground uppercase tracking-widest">Risk Score</p>
                <p className="font-bold text-3xl text-foreground">{Math.ceil((data.entityDetails.industryRating+data.entityDetails.productRating+data.entityDetails.regionRating)/3)}</p>
            </div>
        </motion.div>
    )
}

export default OrganisationCard
