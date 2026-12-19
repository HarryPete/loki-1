import { Building2, User, MessageCircle, X } from "lucide-react"
import { maskAccountNumber } from "@/utility/360/maskAccountNumber"
import { useState } from "react"
import MOA from "./MOA"
import TradeDetails from "./TradeDetails"
import RiskScorecard from "./RiskScorecard"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { motion } from "framer-motion"

const ProfileCard = ({account}) =>
{
    const [ showMOA, setShowMOA ] = useState(false);
    const [ approvals, setShowApprovals ] = useState(false);
    const [ showLicence, setShowLicence ] = useState(false);
    const [ showRiskScore, setShowRiskScore ] = useState(false);
    const [ showRFI, setShowRFI ] = useState(false);
    const [ messages, setMessages ] = useState([{from: 'fp', message: 'Kindly provide our client name'}])
    const [ message, setMessage ] = useState('');

    const handleChat = () =>
    {
      if(!message)
        return

      setMessages((prev)=> [...prev, {from : 'sp', message}]); setMessage('');

      const user = account.entityDetails?.clients?.find((client)=>
      {
        const fullname = client.firstname +' ' +client.lastname;
        if(message.toLowerCase() === fullname.toLocaleLowerCase())
          return client
      });

      setTimeout(()=>
      {
        setMessages((prev)=> [...prev, {from : 'fp', message: 'Searching...'}]);
      },1000)

      setTimeout(()=>
      {
        if(user)
        {
          setMessages((prev)=> [...prev, {from : 'fp', message: 'Client matched'}]); setMessage('')
          setTimeout(()=>
          {
            setMessages((prev)=> [...prev, {from : 'fp', message: 'Fetching details'}]);
          },1000)
          setTimeout(()=>
          {
            setMessages((prev)=> [...prev, {from : 'fp', message: `DOB: ${new Date(user.dateOfBirth).toLocaleDateString()}, Passport No: ${user?.passportDetails?.passportNumber}`}]);
          },1000)
        }
        else
          setMessages((prev)=> [...prev, {from : 'fp', message: 'Client is reluctant to provide information'}]); setMessage('')
      },2000)
    }

    return(
        <motion.div
            className="w-full flex flex-col lg:flex-row gap-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="flex flex-col gap-4 w-full">

            <div className="w-full flex gap-6">
              <div className="flex flex-col items-center justify-center w-1/2 border border-border p-4 rounded-xl gap-4 lg:w-1/2 cursor-pointer bg-card hover:border-primary/30 transition-colors" onClick={()=> setShowRiskScore(true)}>
                <p className="text-md font-bold text-foreground">Risk Score</p>
              </div>
              <div className="flex flex-col items-center justify-center w-1/2 border border-border p-4 rounded-xl gap-4 lg:w-1/2 cursor-pointer bg-card hover:border-primary/30 transition-colors" onClick={()=> setShowLicence(true)}>
                <p className="text-md font-bold text-foreground">Trade Licence</p>
              </div>
              <div className="flex flex-col items-center justify-center w-1/2 border border-border p-4 rounded-xl gap-4 lg:w-1/2 cursor-pointer bg-card hover:border-primary/30 transition-colors" onClick={()=> setShowMOA(true)}>
                <p className="text-md font-bold text-foreground">MOA</p>
              </div>
              {account.entityDetails?.approvals &&
              <div className="flex flex-col items-center justify-center w-1/2 border border-border p-4 rounded-xl gap-4 lg:w-1/2 cursor-pointer bg-card hover:border-primary/30 transition-colors" onClick={()=> setShowApprovals(true)}>
                <p className="text-md font-bold text-foreground">Approvals</p>
              </div>}
            </div>

            <button
                className="fixed bottom-6 right-6 cursor-pointer z-10 w-10 h-10 flex items-center justify-center bg-primary text-primary-foreground rounded-full shadow-lg"
                onClick={()=> setShowRFI(!showRFI)}
            >
                {showRFI ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
            </button>

            {showRFI &&
            <div className="fixed bottom-20 right-6 h-[60%] w-96 border border-border bg-card rounded-2xl z-10 flex flex-col overflow-hidden">
                <p className="w-full px-4 p-6 bg-muted font-bold text-foreground rounded-t-2xl">{account.entityDetails.name}</p>
                <p className="text-center my-4 text-xs text-muted-foreground uppercase tracking-widest">Today</p>
                <div className="flex flex-col w-full h-[55%] gap-3 p-2 overflow-y-scroll">
                {messages.map((chat, index)=>
                (
                  <span key={index} className={`bg-muted text-foreground px-2 py-1 rounded-xl w-fit max-w-[70%] text-sm`} style={{ alignSelf: `${chat.from === 'fp' ? 'start' : 'end'}`}}>{chat.message}</span>
                ))}
                </div>
                <div className="absolute bottom-0 w-[100%] flex gap-2 p-2 bg-card border-t border-border">
                  <input className="border border-border bg-background text-foreground w-[100%] p-2 rounded-xl text-sm" value={message} placeholder="Chat here" onChange={(e)=> setMessage(e.target.value)}/>
                  <Button className='p-6' onClick={handleChat}>Send</Button>
                </div>
            </div>}

            <Dialog open={showRiskScore} onOpenChange={setShowRiskScore}>
                <DialogContent className="max-w-fit">
                    <DialogHeader>
                        <DialogTitle>Risk Score</DialogTitle>
                    </DialogHeader>
                    <RiskScorecard account={account}/>
                </DialogContent>
            </Dialog>

            <Dialog open={showLicence} onOpenChange={setShowLicence}>
                <DialogContent className="max-w-fit">
                    <DialogHeader>
                        <DialogTitle>Trade Licence</DialogTitle>
                    </DialogHeader>
                    <TradeDetails account={account} setShowLicence={setShowLicence}/>
                </DialogContent>
            </Dialog>

            <Dialog open={showMOA} onOpenChange={setShowMOA}>
                <DialogContent className="max-w-fit">
                    <DialogHeader>
                        <DialogTitle>Memorandum of Association</DialogTitle>
                    </DialogHeader>
                    <MOA account={account}/>
                </DialogContent>
            </Dialog>

            <Dialog open={approvals && !!account.entityDetails?.approvals} onOpenChange={setShowApprovals}>
                <DialogContent className="max-w-fit">
                    <DialogHeader>
                        <DialogTitle>Approvals</DialogTitle>
                    </DialogHeader>
                    <div className="flex flex-col items-center gap-4 p-4">
                        <p className="text-primary text-lg">{account.entityDetails?.approvals}</p>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
        </motion.div>
    )
}

export default ProfileCard
