import { Outlet } from 'react-router-dom'

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto flex h-16 items-center px-4">
          <h1 className="text-xl font-bold">ATS Recruitment</h1>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="border-t bg-card py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 ATS Recruitment System. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
