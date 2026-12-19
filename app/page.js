'use client'

import { useEffect, useState } from 'react'
import HeroSection from './components/Herosection'
import Footer from './components/Footer'
import axios from 'axios'
import { toast } from 'sonner'
import { AnimatedTestimonials } from '@/components/ui/animated-testimonials'
import WorldMap from '@/components/ui/world-map'
import CourseTimeline from './components/CourseTimeline'
import CourseBenefits from './components/CourseBenefits'
import InstructorSection from './components/InstructorSection'
import FAQ from './components/FAQ'
import StatSection from './components/StatSection'
import UpcomingBatches from './components/UpcomingBatches'
import MarqueeProfiles from './components/MarqueeProfiles'
import ReferralSection from './components/ReferralSection'
import GlobalPresence from './components/GlobalPresence'

const Home = () =>
{
    const [ displayData, setDisplayData ] = useState(null);
    const [ isLoading, setIsLoading ] = useState(true);

    useEffect(()=>
    {
      getDisplayData();
    },[])

    const getDisplayData = async () =>
    {
      try
      {
        const url = '/api/display'
        const response =await axios.get(url);
        setDisplayData(response.data[0])
      }
      catch(error)
      {
        toast(error.message)
      }
      finally
      {
        setIsLoading(false);
      }
    }

    return(
        <div className='relative bg-background text-foreground'>
          <HeroSection isLoading={isLoading} displayData={displayData}/>
          <StatSection/>
          <GlobalPresence/>
          <MarqueeProfiles isLoading={isLoading} displayData={displayData}/>
          <UpcomingBatches/>
          <CourseBenefits/>
          <CourseTimeline/>
          <InstructorSection/>
          <AnimatedTestimonials testimonials={displayData?.feedbacks} isLoading={isLoading} />
          <FAQ/>
          <Footer/>
      </div>
    )
}

export default Home
