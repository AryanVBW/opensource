import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Coming Soon - Nexus-V | AI-Powered Learning Assistant",
  description: "Something amazing is coming! Nexus-V is building the future of AI-assisted learning. Your Invisible Edge in Every Conversation.. Join our waitlist for exclusive early access.",
  openGraph: {
    title: "Coming Soon - Nexus-V",
    description: "The future of AI-assisted learning is almost here. Join our waitlist for exclusive early access!",
    images: ['/logos/logo.png'],
  },
}

export default function ComingSoonLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}