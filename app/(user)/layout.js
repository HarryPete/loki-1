'use client'

import { PageShell } from '../components/fints'
import Navbar from '../components/Navbar'
import ImpersonateBanner from '../components/ImpersonateBanner'

export default function Layout({ children }) {
    return (
        <PageShell navbar={<Navbar />}>
            {children}
            <ImpersonateBanner />
        </PageShell>
    )
}
