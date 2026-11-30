import TopNav from './TopNav.jsx'
import Footer from './Footer.jsx'
import TabBar from './TabBar.jsx'

// Page shell. Desktop (lg+): top nav + footer. Mobile: bottom tab bar
// (pages render their own MobileTopBar, since its content varies by screen).
export default function Page({ children, tabBar = true, footer = true, className = '' }) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg-page text-text-primary">
      <TopNav />
      <main className={`flex w-full flex-1 flex-col items-center ${tabBar ? 'pb-[100px] lg:pb-0' : ''} ${className}`}>
        {children}
      </main>
      {footer && <Footer />}
      {tabBar && <TabBar />}
    </div>
  )
}
