import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import Navbar from '@/app/components/Navbar'
import { PageShell } from '@/app/components/fints/index'

export const metadata = {
    title: 'FINTS 360',
    description: 'AML Investigation Tool',
}

export default async function ToolLayout({ children }) {
    const session = await auth()
    if (!session) redirect('/login')

    return (
        <>
            <Navbar />
            <PageShell>
                {children}
            </PageShell>
        </>
    )
}
