export interface SchedulerSession {
    id: string
    startTime: Date
    endTime: Date | null
    completedTasks: number
  }
  
  export interface SchedulerTask {
    id: string
    title: string
    deadline: Date
    plannedTime: string | null // Time bucket: "morning", "afternoon", "evening", "night"
    completed: boolean
    createdAt: Date
  }
  
  export interface TimeBucket {
    name: string
    label: string
    hours: string
    averageCompletedTasks: number
    totalSessions: number
  }
  
  export interface SchedulerData {
    sessions: SchedulerSession[]
    tasks: SchedulerTask[]
  }
  
  export interface ProductivityInsight {
    type: "most_productive" | "deadline_pressure" | "time_adjustment"
    message: string
    suggestion?: string
  }
  