'use client'

import { useEffect, useState } from "react"
import { toast } from "sonner"
import axios from "axios"
import { Button } from "@/components/ui/button"

const MOAForm = ({account, setShowMOA}) =>
{

    const [ entities, setEntities ] = useState(null);
    const [ loading, setLoading ] = useState(true);
    const [ buyers, setBuyers ] = useState([]);
    const [ sellers, setSellers ] = useState([]);

    useEffect(()=>
    {
        getEntities();
    },[])

    async function getEntities()
    {
        try
        {
            const url = '/api/tool/entity';
            const response = await axios.get(url);
            setEntities(response.data);
            setLoading(false);
        }
        catch(error)
        {
            toast(error);
            setLoading(false);
        }
    }

    async function updateMOA()
    {
        try
        {
            const url = `/api/tool/entity/${account.entityDetails._id}`;
            await axios.post(url, {buyers, sellers});
        }
        catch(error)
        {
            toast(error);
            setLoading(false);
        }
    }

    if(loading)
        return <>Loading</>

    return(
        <div className="w-[60vw] bg-card border border-border p-8 rounded-2xl">
            <h1 className="text-sm font-semibold text-foreground border-b border-border pb-2 mb-4">Buyers</h1>

            <div className="flex flex-wrap gap-2 mb-4">
                        {entities.map((entity)=>
            (
                <p key={entity._id} className={`p-1 rounded-xl text-xs cursor-pointer ${buyers.length ? (buyers.includes(entity._id) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground") : "bg-muted text-muted-foreground"}`} onClick={()=> setBuyers((prev)=> [...prev, entity._id])}>{entity.name}</p>
            ))}
            </div>
            <h1 className="text-sm font-semibold text-foreground border-b border-border pb-2 mb-4">Sellers</h1>
            <div className="flex flex-wrap gap-2 mb-4">

            {entities.map((entity)=>
            (
                <p key={entity._id} className={`p-1 rounded-xl text-xs cursor-pointer ${buyers.length ? (sellers.includes(entity._id) ? "bg-destructive text-destructive-foreground" : "bg-muted text-muted-foreground") : "bg-muted text-muted-foreground"}`} onClick={()=> setSellers((prev)=> [...prev, entity._id])}>{entity.name}</p>
            ))}
            </div>
            <div className="flex gap-2">
                <Button onClick={updateMOA}>Update MOA</Button>
                <Button onClick={()=> setShowMOA(false)}>Cancel</Button>
            </div>
        </div>
    )
}

export default MOAForm
