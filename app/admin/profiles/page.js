'use client'

import { PageHero, Skeleton } from "@/app/components/fints/index";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FormatDate } from "@/utility/FormatDate"
import axios from "axios";
import { useEffect, useState } from "react";
import defaultDP from '../../../assets/defaultDP.png'
import { toast } from "sonner";
import Image from "next/image";
import ProfileForm from "@/app/components/ProfileForm";
import EnrollmentForm from "@/app/components/EnrollmentForm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Users = () =>
{
    const [ isLoading, setIsLoading ] = useState(true);
    const [ users, setUsers ] = useState(null);   
    const [ newUser, setNewUser ] = useState(false);   
    const [ openUserId, setOpenUserId ] = useState(null);
    const [ filteredusers, setFilteredUsers ] = useState(null);
    const [ batches, setBatches ] = useState(null);
    const [ newEnrollment, setNewEnrollment ] = useState(false);
    const [ searchType, setSearchType ] = useState('name');
    const [ searchValue, setSearchValue ] = useState('');

    const handleOpenDialog = (userId) => 
    {
        setOpenUserId(userId);
    };

    const handleCloseDialog = () => 
    {
        setOpenUserId(null);
    };

    useEffect(()=>
    {
        getProfiles();
        getBatches();
    },[])

    const getBatches = async () =>
    {
        try
        {
            const url = `/api/batch`
            const response = await axios.get(url);
            setBatches(response.data)
        }
        catch(error)
        {
            toast.error(error.message);     
        } 
    }

    const getProfiles = async ()=>
    {
        try
        {
            const url = '/api/user';
            const response = await axios.get(url);
            const users = [];
            response.data.forEach((user, index)=>
            {
                users.push({...user, position: index+1})
            })
            setUsers(users)
            setFilteredUsers(users)
        }
        catch(error)
        {
            toast(error.message)
        }
        finally
        {
            setIsLoading(false)
        }
    }

    const handleChange = (e) =>
    {
        let search = e.target.value
        setSearchValue(search)
        const filteredNames = users.filter((user)=> 
        {
            if(searchType === 'name')
                return user.name.includes(search.toLowerCase()) || user.email.includes(search.toLowerCase())
            if(searchType === 'country')
                return user.country?.toLowerCase().includes(search.toLowerCase())
            else
                return user.organisation?.toLowerCase().includes(search.toLowerCase())
        });
        setFilteredUsers(filteredNames)
    }

    if(isLoading)
        return (
            <div className="space-y-6">
                <Skeleton className="h-44 rounded-3xl" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
                </div>
            </div>
        )

    return(
            
        <div className="relative mx-auto w-full max-w-[90rem] space-y-6 text-foreground">
            <PageHero
                pill="User management"
                title="Student"
                highlight="profiles."
                description="View, search and manage all registered student profiles."
                stat={filteredusers ? { value: filteredusers.length, label: filteredusers.length === 1 ? "profile" : "profiles" } : null}
                action={<ProfileForm newUser={newUser} setNewUser={setNewUser} />}
            />

            <div className="flex gap-2">
                <div className="relative flex-1">
                    <input
                        className="h-11 w-full rounded-xl border border-border bg-foreground/[0.03] px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        value={searchValue}
                        onChange={(e) => handleChange(e)}
                        placeholder="Search profiles…"
                    />
                    {searchValue && (
                        <button
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={() => { setFilteredUsers(users); setSearchType('name'); setSearchValue(''); }}
                        >
                            ✕
                        </button>
                    )}
                </div>
                <Select onValueChange={setSearchType}>
                    <SelectTrigger className="h-11 w-40 rounded-xl border border-border bg-foreground/[0.03] px-4 text-sm">
                        <SelectValue placeholder="Search by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="name">Name / Email</SelectItem>
                        <SelectItem value="country">Country</SelectItem>
                        <SelectItem value="organisation">Organisation</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredusers?.map((user) => (
                    <div
                        key={user._id}
                        className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors hover:border-primary/30 hover:bg-foreground/[0.04]"
                    >
                        <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />
                        <div className="flex items-center gap-3">
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border">
                                <Image className="size-full object-cover object-top" src={user?.imageURL || defaultDP} alt={user.name} width={44} height={44} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                                <p className="truncate text-xs text-primary-soft">{user?.country}</p>
                                <p className="truncate text-xs text-muted-foreground">{user?.organisation || '—'}</p>
                            </div>
                            <button
                                onClick={() => handleOpenDialog(user._id)}
                                className="shrink-0 rounded-lg border border-border bg-foreground/[0.04] px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
                            >
                                Details
                            </button>
                        </div>

                        <Dialog open={openUserId === user._id} onOpenChange={handleCloseDialog}>
                            <DialogContent className="sm:max-w-md text-sm">
                                <DialogHeader>
                                    <DialogTitle>{user.name}</DialogTitle>
                                    <DialogDescription className="capitalize">{user.role}</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="flex justify-center">
                                        <div className="size-20 overflow-hidden rounded-2xl border border-border">
                                            <Image className="size-full object-cover object-top" src={user?.imageURL || defaultDP} alt={user.name} width={80} height={80} />
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Profile details</p>
                                        <div className="space-y-1.5 rounded-xl border border-border p-3">
                                            {[
                                                ['Email', user?.email],
                                                ['Contact', user?.contact],
                                                ['Experience', user?.experience],
                                                ['Domain', user?.domain],
                                                ['Country', user?.country],
                                            ].map(([label, value]) => (
                                                <div key={label} className="flex items-center justify-between gap-4">
                                                    <span className="text-muted-foreground">{label}</span>
                                                    <span className="text-right text-foreground">{value || '—'}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">Enrollments</p>
                                        <div className="space-y-1 rounded-xl border border-border p-3">
                                            {user?.enrollments?.length > 0
                                                ? user.enrollments.map((e) => (
                                                    <p key={e._id} className="text-foreground">{e?.batch?.title}</p>
                                                ))
                                                : <p className="text-muted-foreground">No enrollments</p>
                                            }
                                        </div>
                                    </div>

                                    <EnrollmentForm newEnrollment={newEnrollment} setNewEnrollment={setNewEnrollment} batches={batches} user={user} getProfiles={getProfiles} />
                                    <p className="text-xs text-muted-foreground">{user.role} since {FormatDate(user.createdAt)}</p>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Users