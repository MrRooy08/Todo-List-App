import React from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { BookOpen, Plus } from 'lucide-react'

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
<<<<<<< Updated upstream
                <a href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                  Dashboard
                </a>
                <a href="/tasks" className="text-primary font-medium">
                  Tasks
                </a>
                <a href="#schedule" className="text-muted-foreground hover:text-foreground transition-colors">
                  Schedule
                </a>
                <a href="#analytics" className="text-muted-foreground hover:text-foreground transition-colors">
                  Analytics
                </a>
=======
                <Link to="/task" className="text-primary font-medium hover:text-foreground transition-colors">
                  Tasks
                </Link>
                <Link to="/time-tracker" className="text-primary font-medium hover:text-foreground transition-colors">
                  Time Tracker
                </Link>
                <Link to="/smart-schedule" className="text-primary font-medium hover:text-foreground transition-colors">
                  Smart Schedule
                </Link>
                <Link to="/setting" className="text-primary font-medium hover:text-foreground transition-colors">
                  Setting
                </Link>
>>>>>>> Stashed changes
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