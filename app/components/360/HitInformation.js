import Link from "next/link"
import { motion } from "framer-motion"

function HitInformation({account, setActiveAccount})
{
    console.log(account);

    return(
        <motion.div
            className="w-[40vw] bg-card border border-border p-8 rounded-2xl relative"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            <h1 className="text-sm font-semibold text-foreground border-b border-border pb-2 mb-3">Hit Information</h1>
            <div className="flex flex-col gap-4">
                {account.type === 'Personal' ?
                <div className="flex flex-col gap-4 w-full">
                    <p className="text-foreground"><span className="font-bold">DOB : </span>{new Date(account.personalDetails.dateOfBirth).toLocaleDateString()}</p>
                    <p className="text-foreground"><span className="font-bold">Passport Number : </span>{account.personalDetails.passportDetails.passportNumber}</p>
                    <p className="text-foreground"><span className="font-bold">Country : </span>{account.personalDetails.passportDetails.countryOfIssue}</p>
                    {account.personalDetails.isPEP === "No" && <p className="text-center italic font-bold bg-primary/20 text-primary w-full p-2 rounded-xl"><span>No Hit Found </span></p>}
                </div> :
                <div className="flex flex-col gap-4 w-full">
                    <p className="text-foreground"><span className="font-bold">Industry : </span>{account.entityDetails.industry}</p>
                    <p className="text-foreground"><span className="font-bold">Region : </span>{account.entityDetails.region}</p>
                </div>}
                <div>
                <div className="flex flex-col gap-4">
                    {account.articles.map((article)=>
                    (
                      <div key={article._id} className="flex flex-col justify-between gap-1">
                        <Link href={`/web/fincle/${article.title}`} className="underline text-primary" key={article._id}>{article.title.slice(0,50) +'...'}</Link>
                        <p className="text-muted-foreground"><span className="font-bold text-foreground">Source : </span>OFAC Black List</p>
                      </div>
                    ))}
                  </div>

                <button className="absolute top-6 right-6 text-muted-foreground text-2xl font-bold hover:text-foreground" onClick={()=> setActiveAccount(null)}>X</button>
                </div>
            </div>
        </motion.div>
    )
}

export default HitInformation
