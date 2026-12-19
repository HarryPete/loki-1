import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
 
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormMessageeFormMessage} from "@/components/ui/form"
  import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';

import axios from "axios"
import { toast } from "sonner"
import { useState } from "react"
import { Loader2 } from "lucide-react"

const formSchema = z.object({
  name: z.string().min(4, {
    message: "Name must be at least 4 characters.",
  }),
  contact: z.string().min(10, {
    message: "Invalid contact number",
  }),
  linkedIn: z.string().min(10, {
    message: "Enter valid URL",
  }),
  organisation: z.string().min(4, {
    message: "Enter valid company name",
  }),
  domain: z.string().min(3, {
    message: "Select a domain",
  }),
  experience: z.string().min(1, {
    message: "Invalid experience",
  }),
  country: z.string().min(4, {
    message: "Enter valid country",
  }),
})

export const countries = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria",
    "Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan",
    "Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde","Cambodia",
    "Cameroon","Canada","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo","Costa Rica",
    "Croatia","Cuba","Cyprus","Czech Republic","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt",
    "El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon",
    "Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana",
    "Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel",
    "Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos",
    "Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi",
    "Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova",
    "Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands",
    "New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau",
    "Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania",
    "Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe",
    "Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia",
    "South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria",
    "Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey",
    "Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan",
    "Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
]

export const domains =
[
    {
        id: 1,
        domain: 'Transaction Monitoring'
    },
    {
        id: 2,
        domain: 'KYC'
    },
    {
        id: 3,
        domain: 'CDD'
    },
    {
        id: 4,
        domain: 'SAR/STR'
    },
    {
        id: 5,
        domain: 'Teller/Front Office'
    },
    {
        id: 6,
        domain: 'QC/QA'
    },
    {
        id: 7,
        domain: 'Legal'
    },
    {
        id: 8,
        domain: 'Audit'
    },
    {
        id: 9,
        domain: 'Fraud'
    },
    {
        id: 10,
        domain: 'Risk Ops'
    },
    {
        id: 11,
        domain: 'Others'
    },
] 

const ProfileDetails = ({userData, setEditInfo, editInfo, getUserData, getBatch, level}) =>
{
    const { name, contact, linkedIn, organisation, experience, country, domain } = userData;
    const [ isLoading, setIsLoading ] = useState(false);

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: 
        {
            name: name ?? "",
            contact: contact ?? "",
            linkedIn: linkedIn ?? "",
            organisation: organisation ?? "",
            experience: experience ?? "",
            country: country ?? "", 
            domain: domain ?? ""
        },
    })

    async function onSubmit(data) 
    {
        try
        {
            setIsLoading(true);
            const url = `/api/user/${userData._id}`
            const response = await axios.put(url, data);
            toast(response.data.message);
            if(level === 'admin')
                getBatch();
            else
                getUserData();
            setEditInfo(false)
        }   
        catch(error)
        {
            console.log(error)
        }
        finally
        {
            setIsLoading(false)
        }
    }

    return (
    <Dialog open={editInfo} onOpenChange={setEditInfo}>
        <DialogTrigger asChild>
            <Button className='w-min text-xs h-6'>Edit</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] text-sm">
            <DialogHeader>
                <DialogTitle>Edit your profile</DialogTitle>
                <DialogDescription>
                    Make changes to your profile here.
                </DialogDescription>
            </DialogHeader>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                        <Input className='h-10 text-sm' {...field} />
                        </FormControl>
                        <FormDescription>
                        </FormDescription>
                        <FormMessage/>
                    </FormItem>)}
                />
                
                <FormField
                    control={form.control}
                    name="contact"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Contact</FormLabel>
                        <FormControl>
                        <Input className='h-10 text-sm' {...field} />
                        </FormControl>
                        <FormDescription>
                        </FormDescription>
                        <FormMessage/>
                    </FormItem>)}
                />
                <FormField
                    control={form.control}
                    name="organisation"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Organisation</FormLabel>
                        <FormControl>
                        <Input className='h-10 text-sm' {...field} />
                        </FormControl>
                        <FormDescription>
                        </FormDescription>
                        <FormMessage/>
                    </FormItem>)}
                />

            <FormField
                control={form.control}
                name="domain"
                render={({ field }) => (
                <FormItem>
                <FormLabel>Domain</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl className='h-10 text-sm'>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your domain" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {domains.map((data)=>
                  (
                    <SelectItem className='h-10 text-sm' value={data.domain} key={data.id}>{data.domain}</SelectItem>
                  ))}                  
                </SelectContent>
                </Select>
                <FormMessage />
            </FormItem>
            )}
            />

                <FormField
                    control={form.control}
                    name="experience"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Experience</FormLabel>
                        <FormControl>
                        <Input className='h-10 text-sm' {...field} />
                        </FormControl>
                        <FormDescription>
                        </FormDescription>
                        <FormMessage/>
                    </FormItem>)}
                />      
                <FormField
                    control={form.control}
                    name="linkedIn"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Linked in</FormLabel>
                        <FormControl>
                        <Input className='h-10 text-sm' {...field} />
                        </FormControl>
                        <FormDescription>
                        </FormDescription>
                        <FormMessage/>
                    </FormItem>)}
                />
                <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl className='h-10 text-sm'>
                            <SelectTrigger>
                                <SelectValue placeholder="Select your country" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-60">
                            {countries.map((c) => (
                                <SelectItem className='h-9 text-sm' value={c} key={c}>{c}</SelectItem>
                            ))}
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>)}
                />
                
            { isLoading ? <Button>
                <Loader2 className='animate-spin'/>
                Updating...
            </Button> :                       
                <Button type="submit">Update</Button>}
                </form>
            </Form>
        </DialogContent>
    </Dialog>
  )
}

export default ProfileDetails
