'use client'

import { PageShell } from '../components/fints'
import Navbar from '../components/Navbar'

export default function Layout({ children }) {
    return (
        <PageShell
            fixedBackdrop
            navbar={<Navbar />}
        >
            {children}
        </PageShell>
    )
}