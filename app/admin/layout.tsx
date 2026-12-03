'use client'

import { useState } from 'react'
import Sidebar from '@/components/admin/Sidebar'
import Header from '@/components/admin/Header'
import { ConferenceProvider } from '@/contexts/ConferenceContext'
import { AuthProvider } from '@/contexts/AuthContext'
import '../home-typography.css'
import './admin-shell.css'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <AuthProvider>
      <ConferenceProvider>
        <div className="admin-shell min-h-screen bg-slate-50">
          <div className="flex h-screen overflow-hidden">
            <Sidebar
              mobileOpen={mobileNavOpen}
              onClose={() => setMobileNavOpen(false)}
            />
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              <div className="flex-shrink-0">
                <Header onMenuClick={() => setMobileNavOpen(true)} />
              </div>
              <main className="min-h-0 flex-1 overflow-y-auto bg-slate-50">
                <div className="mx-auto max-w-7xl p-4 sm:p-6">
                  {children}
                </div>
              </main>
            </div>
          </div>
        </div>
      </ConferenceProvider>
    </AuthProvider>
  )
}
