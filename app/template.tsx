import ScrollReveal from '@/components/ScrollReveal'

// Re-mounts on every navigation: the new page fades in, and scroll reveal is set up for it
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-in">
      {children}
      <ScrollReveal />
    </div>
  )
}
