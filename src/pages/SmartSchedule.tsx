
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Target, TrendingUp, AlertTriangle, CheckCircle, Plus, Brain, Zap } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import type { SchedulerTask, SchedulerSession } from "@/slice/smartSchedule"
import {
    getSchedulerData,
    saveSchedulerData,
    getTimeBuckets,
    getMostProductiveTimeBucket,
    generateInsights,
} from "@/lib/smartScheduleUtils"
import Header from "@/_components/Header"
// import { getDailyLogData } from "@/lib/dailyLogUtils"

export default function EnergySmartScheduler() {
    const [data, setData] = useState({ sessions: [] as SchedulerSession[], tasks: [] as SchedulerTask[] })
    const [newTask, setNewTask] = useState({ title: "", deadline: "" })
    const [suggestedTime, setSuggestedTime] = useState<string | null>(null)
    const [showSuggestion, setShowSuggestion] = useState(false)

    useEffect(() => {
        const storedData = getSchedulerData()
        setData(storedData)
    }, [])

    const addMockSession = () => {
        const now = new Date()
        const startTime = new Date(now.getTime() - Math.random() * 12 * 60 * 60 * 1000) // Random start within last 12 hours
        const duration = Math.random() * 3 * 60 * 60 * 1000 // Random duration up to 3 hours
        const endTime = new Date(startTime.getTime() + duration)

        const newSession: SchedulerSession = {
            id: `session-${Date.now()}`,
            startTime,
            endTime: Math.random() > 0.1 ? endTime : null, // 90% completion rate
            completedTasks: Math.floor(Math.random() * 5) + 1, // 1-5 completed tasks
        }

        const updatedData = {
            ...data,
            sessions: [...data.sessions, newSession],
        }
        setData(updatedData)
        saveSchedulerData(updatedData)
    }

    const handleDeadlineChange = (deadline: string) => {
        setNewTask({ ...newTask, deadline })

        if (deadline && data.sessions.length > 0) {
            const mostProductive = getMostProductiveTimeBucket(data.sessions)
            if (mostProductive) {
                setSuggestedTime(mostProductive.name)
                setShowSuggestion(true)
            }
        } else {
            setShowSuggestion(false)
        }
    }

    const findBestAvailableTime = (sessions: SchedulerSession[], targetDate: Date, currentTime: Date | null) => {
        const timeBuckets = getTimeBuckets(sessions)
        const sortedBuckets = timeBuckets.sort((a, b) => b.averageCompletedTasks - a.averageCompletedTasks)

        // If not today, return the most productive time
        if (!currentTime) {
            return sortedBuckets[0] || null
        }

        // For today, find the best available time that hasn't passed
        const currentHour = currentTime.getHours()

        for (const bucket of sortedBuckets) {
            const [startHour] = bucket.hours.split("-").map((h) => Number.parseInt(h))
            if (startHour > currentHour) {
                return bucket
            }
        }

        // If all optimal times have passed, suggest the next best available time
        // Find the next time bucket that's still available today
        const availableBuckets = sortedBuckets.filter((bucket) => {
            const [startHour] = bucket.hours.split("-").map((h) => Number.parseInt(h))
            return startHour > currentHour
        })

        return availableBuckets[0] || null
    }

    const createTask = (acceptSuggestion = false) => {
        if (!newTask.title || !newTask.deadline) return

        let finalDeadline = new Date(newTask.deadline)

        if (acceptSuggestion && suggestedTime) {
            const selectedDate = new Date(newTask.deadline)
            const now = new Date()
            const isToday = selectedDate.toDateString() === now.toDateString()

            const bestTime = findBestAvailableTime(data.sessions, selectedDate, isToday ? now : null)

            if (bestTime) {
                const deadlineDate = new Date(newTask.deadline)
                const [startHour] = bestTime.hours.split("-").map((h) => Number.parseInt(h))

                // Set the deadline to the start of the best available time bucket
                deadlineDate.setHours(startHour, 0, 0, 0)
                finalDeadline = deadlineDate
            }
        }

        const task: SchedulerTask = {
            id: `task-${Date.now()}`,
            title: newTask.title,
            deadline: finalDeadline,
            plannedTime: acceptSuggestion ? suggestedTime : null,
            completed: false,
            createdAt: new Date(),
        }

        const updatedData = {
            ...data,
            tasks: [...data.tasks, task],
        }
        setData(updatedData)
        saveSchedulerData(updatedData)
        setNewTask({ title: "", deadline: "" })
        setShowSuggestion(false)
        setSuggestedTime(null)
    }

    const toggleTaskCompletion = (taskId: string) => {
        const updatedData = {
            ...data,
            tasks: data.tasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task)),
        }
        setData(updatedData)
        saveSchedulerData(updatedData)
    }

    const timeBuckets = getTimeBuckets(data.sessions)
    const mostProductive = getMostProductiveTimeBucket(data.sessions)
    const insights = generateInsights(data.sessions, data.tasks)
    //   const dailyLogData = getDailyLogData()

    const getChartData = () => {
        return timeBuckets.map((bucket) => ({
            name: bucket.label,
            hours: bucket.hours,
            avgTasks: Number(bucket.averageCompletedTasks.toFixed(1)),
            sessions: bucket.totalSessions,
        }))
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <Header />
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Energy Smart Scheduler</h1>
                        <p className="text-muted-foreground">AI-powered task scheduling based on your productivity patterns</p>
                    </div>
                    <Button onClick={addMockSession} variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Mock Session
                    </Button>
                </div>

                <Tabs defaultValue="analytics" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="analytics">Analytics</TabsTrigger>
                        <TabsTrigger value="planner">Task Planner</TabsTrigger>
                        <TabsTrigger value="logs">Daily Logs</TabsTrigger>
                    </TabsList>

                    <TabsContent value="analytics" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
                                    <Target className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{data.sessions.length}</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{data.tasks.length}</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Most Productive</CardTitle>
                                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{mostProductive ? mostProductive.label : "N/A"}</div>
                                    <p className="text-xs text-muted-foreground">
                                        {mostProductive ? `${mostProductive.averageCompletedTasks.toFixed(1)} avg tasks` : "Add sessions"}
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                                    <Zap className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {data.tasks.length > 0
                                            ? `${Math.round((data.tasks.filter((t) => t.completed).length / data.tasks.length) * 100)}%`
                                            : "0%"}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart className="h-5 w-5" />
                                    Tasks Completed by Time of Day
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {data.sessions.length > 0 ? (
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={getChartData()}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="name" />
                                                <YAxis />
                                                <Tooltip
                                                    formatter={(value, name) => [
                                                        name === "avgTasks" ? `${value} avg tasks` : `${value} sessions`,
                                                        name === "avgTasks" ? "Average Tasks" : "Total Sessions",
                                                    ]}
                                                    labelFormatter={(label) => {
                                                        const bucket = timeBuckets.find((b) => b.label === label)
                                                        return `${label} (${bucket?.hours})`
                                                    }}
                                                />
                                                <Bar dataKey="avgTasks" fill="hsl(var(--primary))" name="avgTasks" />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="h-64 flex items-center justify-center text-muted-foreground">
                                        <div className="text-center">
                                            <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                            <p>No session data available</p>
                                            <p className="text-sm">Add some sessions to see your productivity patterns</p>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {insights.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <Brain className="h-5 w-5" />
                                    AI Insights
                                </h3>
                                {insights.map((insight, index) => (
                                    <Alert
                                        key={index}
                                        className={insight.type === "deadline_pressure" ? "border-orange-200 bg-orange-50/50" : ""}
                                    >
                                        {insight.type === "deadline_pressure" && <AlertTriangle className="h-4 w-4" />}
                                        {insight.type === "most_productive" && <TrendingUp className="h-4 w-4" />}
                                        {insight.type === "time_adjustment" && <Clock className="h-4 w-4" />}
                                        <AlertDescription>
                                            <strong>{insight.message}</strong>
                                            {insight.suggestion && <div className="mt-1 text-sm">{insight.suggestion}</div>}
                                        </AlertDescription>
                                    </Alert>
                                ))}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="planner" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Plus className="h-5 w-5" />
                                    Create New Task
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="task-title">Task Title</Label>
                                        <Input
                                            id="task-title"
                                            placeholder="Enter task title..."
                                            value={newTask.title}
                                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="task-deadline">Deadline</Label>
                                        <Input
                                            id="task-deadline"
                                            type="datetime-local"
                                            value={newTask.deadline}
                                            onChange={(e) => handleDeadlineChange(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {showSuggestion &&
                                    suggestedTime &&
                                    (() => {
                                        const selectedDate = new Date(newTask.deadline)
                                        const now = new Date()
                                        const isToday = selectedDate.toDateString() === now.toDateString()
                                        const bestTime = findBestAvailableTime(data.sessions, selectedDate, isToday ? now : null)

                                        if (!bestTime) {
                                            return (
                                                <Alert className="border-orange-200 bg-orange-50/50">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <AlertDescription>
                                                        <strong>No optimal time available:</strong> All your most productive hours have passed for
                                                        today. Consider scheduling for tomorrow or choose a different time.
                                                        <div className="flex gap-2 mt-3">
                                                            <Button size="sm" variant="outline" onClick={() => createTask(false)}>
                                                                Create Anyway
                                                            </Button>
                                                        </div>
                                                    </AlertDescription>
                                                </Alert>
                                            )
                                        }

                                        const isAlternative = bestTime.name !== getMostProductiveTimeBucket(data.sessions)?.name

                                        return (
                                            <Alert className="border-green-200 bg-green-50/50">
                                                <TrendingUp className="h-4 w-4" />
                                                <AlertDescription>
                                                    <strong>{isAlternative ? "Alternative Suggestion:" : "Smart Suggestion:"}</strong>
                                                    {isAlternative
                                                        ? ` Your most productive time has passed. Next best option is `
                                                        : ` You usually finish most tasks in the `}
                                                    <strong>
                                                        {bestTime.label} ({bestTime.hours}h)
                                                    </strong>
                                                    {isAlternative
                                                        ? ` with ${bestTime.averageCompletedTasks.toFixed(1)} avg tasks completed.`
                                                        : `. Recommend scheduling here for optimal productivity.`}
                                                    <div className="flex gap-2 mt-3">
                                                        <Button
                                                            size="sm"
                                                            onClick={() => createTask(true)}
                                                            className="bg-green-600 hover:bg-green-700"
                                                        >
                                                            Accept Suggestion
                                                        </Button>
                                                        <Button size="sm" variant="outline" onClick={() => createTask(false)}>
                                                            Create Without Time
                                                        </Button>
                                                    </div>
                                                </AlertDescription>
                                            </Alert>
                                        )
                                    })()}

                                {!showSuggestion && (
                                    <Button
                                        onClick={() => createTask(false)}
                                        disabled={!newTask.title || !newTask.deadline}
                                        className="w-full"
                                    >
                                        Create Task
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle className="h-5 w-5" />
                                    Your Tasks
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {data.tasks.length > 0 ? (
                                    <div className="space-y-3">
                                        {data.tasks
                                            .sort((a, b) => a.deadline.getTime() - b.deadline.getTime())
                                            .map((task) => (
                                                <div
                                                    key={task.id}
                                                    className={`flex items-center justify-between p-3 rounded-lg border ${task.completed ? "bg-green-50 border-green-200" : "bg-background"
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Button
                                                            size="sm"
                                                            variant={task.completed ? "default" : "outline"}
                                                            onClick={() => toggleTaskCompletion(task.id)}
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </Button>
                                                        <div>
                                                            <h4 className={`font-medium ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                                                                {task.title}
                                                            </h4>
                                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                                <Calendar className="h-3 w-3" />
                                                                {task.deadline.toLocaleDateString()}{" "}
                                                                {task.deadline.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                                                {task.plannedTime && (
                                                                    <>
                                                                        <Clock className="h-3 w-3 ml-2" />
                                                                        <Badge variant="secondary" className="text-xs">
                                                                            {task.plannedTime}
                                                                        </Badge>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>No tasks created yet</p>
                                        <p className="text-sm">Create your first task above to get started</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="logs" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Daily Log Integration
                                </CardTitle>
                            </CardHeader>
                            <CardContent>

                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
