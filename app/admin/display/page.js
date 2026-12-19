'use client'

import { PageHero } from "@/app/components/fints/index";

const Display = () =>
{
    return(
        <div className="relative mx-auto w-full max-w-[90rem] space-y-8 text-foreground">
            <PageHero
                pill="Platform display"
                title="Display"
                highlight="settings."
                description="Manage platform display configuration and public-facing content."
            />
            <p className="text-center text-muted-foreground">This route is under construction.</p>
        </div>
    )
}

export default Display
