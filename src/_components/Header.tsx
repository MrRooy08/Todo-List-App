import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'

function Header() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary-foreground" />
                </div>
                <h1 className="text-xl font-bold text-foreground">StudySync</h1>
              </div>
              <nav className="hidden md:flex items-center gap-6">
                <Link to="/dashboard" className="text-primary font-medium hover:text-foreground transition-colors">
                  Dashboard
                </Link>
                <Link to="/task" className="text-primary font-medium hover:text-foreground transition-colors">
                  Tasks
                </Link>
                <Link to="/schedule" className="text-primary font-medium hover:text-foreground transition-colors">
                  Schedule
                </Link>
                <Link to="/analytics" className="text-primary font-medium hover:text-foreground transition-colors">
                  Analytics
                </Link>
                <Link to="/time-tracker" className="text-primary font-medium hover:text-foreground transition-colors">
                  Time Tracker
                </Link>
                <Link to="/setting" className="text-primary font-medium hover:text-foreground transition-colors">
                  Setting
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src="/placeholder.svg" alt="User" />
                <AvatarFallback className="bg-secondary text-secondary-foreground">MA</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>
  )
}

export default Header