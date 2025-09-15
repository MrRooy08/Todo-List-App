import type {
    SchedulerData,
    SchedulerSession,
    SchedulerTask,
    TimeBucket,
    ProductivityInsight,
  } from "@/slice/smartSchedule"
  
  const STORAGE_KEY = "energy-smart-scheduler-data"
  
  export const getSchedulerData = (): SchedulerData => {
    if (typeof window === "undefined") {
      return { sessions: [], tasks: [] }
    }
  
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return { sessions: [], tasks: [] }
    }
  
    try {
      const data = JSON.parse(stored)
      // Convert date strings back to Date objects
      data.sessions = data.sessions.map((session: any) => ({
        ...session,
        startTime: new Date(session.startTime),
        endTime: session.endTime ? new Date(session.endTime) : null,
      }))
      data.tasks = data.tasks.map((task: any) => ({
        ...task,
        deadline: new Date(task.deadline),
        createdAt: new Date(task.createdAt),
      }))
      return data
    } catch {
      return { sessions: [], tasks: [] }
    }
  }
  
  export const saveSchedulerData = (data: SchedulerData): void => {
    if (typeof window === "undefined") return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }
  
  export const getTimeBuckets = (sessions: SchedulerSession[]): TimeBucket[] => {
    const buckets = [
      { name: "morning", label: "Morning", hours: "6–12", averageCompletedTasks: 0, totalSessions: 0 },
      { name: "afternoon", label: "Afternoon", hours: "12–18", averageCompletedTasks: 0, totalSessions: 0 },
      { name: "evening", label: "Evening", hours: "18–24", averageCompletedTasks: 0, totalSessions: 0 },
      { name: "night", label: "Night", hours: "0–6", averageCompletedTasks: 0, totalSessions: 0 },
    ]
  
    const bucketData = buckets.map((bucket) => ({ ...bucket, sessions: [] as SchedulerSession[] }))
  
    sessions.forEach((session) => {
      const hour = session.startTime.getHours()
      let bucketIndex = 0
  
      if (hour >= 6 && hour < 12)
        bucketIndex = 0 // morning
      else if (hour >= 12 && hour < 18)
        bucketIndex = 1 // afternoon
      else if (hour >= 18 && hour < 24)
        bucketIndex = 2 // evening
      else bucketIndex = 3 // night
  
      bucketData[bucketIndex].sessions.push(session)
    })
  
    return bucketData.map((bucket) => ({
      name: bucket.name,
      label: bucket.label,
      hours: bucket.hours,
      totalSessions: bucket.sessions.length,
      averageCompletedTasks:
        bucket.sessions.length > 0
          ? bucket.sessions.reduce((sum, s) => sum + s.completedTasks, 0) / bucket.sessions.length
          : 0,
    }))
  }
  
  export const getMostProductiveTimeBucket = (sessions: SchedulerSession[]): TimeBucket | null => {
    const buckets = getTimeBuckets(sessions)
    const validBuckets = buckets.filter((b) => b.totalSessions > 0)
  
    if (validBuckets.length === 0) return null
  
    return validBuckets.reduce((best, current) =>
      current.averageCompletedTasks > best.averageCompletedTasks ? current : best,
    )
  }
  
  export const generateInsights = (sessions: SchedulerSession[], tasks: SchedulerTask[]): ProductivityInsight[] => {
    const insights: ProductivityInsight[] = []
  
    // Most productive time insight
    const mostProductive = getMostProductiveTimeBucket(sessions)
    if (mostProductive) {
      insights.push({
        type: "most_productive",
        message: `You usually finish most tasks in the ${mostProductive.label} (${mostProductive.hours}h)`,
        suggestion: `Consider scheduling important tasks during this time for optimal productivity.`,
      })
    }
  
    // Deadline pressure detection
    const completedTasks = tasks.filter((t) => t.completed)
    const lastMinuteTasks = completedTasks.filter((task) => {
      const timeToDeadline = task.deadline.getTime() - task.createdAt.getTime()
      const dayInMs = 24 * 60 * 60 * 1000
      return timeToDeadline < dayInMs // Completed within 24 hours of creation
    })
  
    if (lastMinuteTasks.length > completedTasks.length * 0.6) {
      insights.push({
        type: "deadline_pressure",
        message: "Deadline Pressure Mode detected",
        suggestion: "You tend to complete tasks close to deadlines. Consider starting earlier to reduce stress.",
      })
    }
  
    // Time adjustment insight
    const failedPlannedTasks = tasks.filter((t) => t.plannedTime && !t.completed)
    if (failedPlannedTasks.length > 0 && mostProductive) {
      const wrongTimeTasks = failedPlannedTasks.filter((t) => t.plannedTime !== mostProductive.name)
      if (wrongTimeTasks.length > failedPlannedTasks.length * 0.5) {
        insights.push({
          type: "time_adjustment",
          message: "Consider adjusting your task scheduling",
          suggestion: `Many incomplete tasks were scheduled outside your most productive ${mostProductive.label} hours.`,
        })
      }
    }
  
    return insights
  }
  