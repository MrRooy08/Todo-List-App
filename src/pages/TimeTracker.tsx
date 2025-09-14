"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
    Play,
    Pause,
    Square,
    Target,
    TrendingUp,
    Brain,
    Timer,
    BarChart3,
    ChevronDown, ChevronRight, ChevronUp
} from "lucide-react"
import Header from "@/_components/Header"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/store/store"
import { deleteTask, toggleComplete, type Task } from "@/slice/TaskSlice"
import TaskItem from "@/_components/tasks/TaskItem"
import { Checkbox } from "@/components/ui/checkbox"

// Mock data for time tracking
const initialSessions = [
    {
        id: 1,
        subject: "CTDL",
        subjectName: "Cấu trúc dữ liệu",
        activity: "Học lý thuyết",
        duration: 1500, // 25 minutes in seconds
        date: "2024-01-15",
        startTime: "09:00",
        endTime: "09:25",
        type: "study",
        completed: true,
    },
    {
        id: 2,
        subject: "MMT",
        subjectName: "Mạng máy tính",
        activity: "Làm bài tập",
        duration: 1800, // 30 minutes
        date: "2024-01-15",
        startTime: "10:00",
        endTime: "10:30",
        type: "assignment",
        completed: true,
    },
    {
        id: 3,
        subject: "QLDA",
        subjectName: "Quản lý dự án",
        activity: "Chuẩn bị thuyết trình",
        duration: 2700, // 45 minutes
        date: "2024-01-15",
        startTime: "14:00",
        endTime: "14:45",
        type: "project",
        completed: true,
    },
]


export default function TimeTrackerPage() {
    const [sessions, setSessions] = useState(initialSessions)
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [isTimerRunning, setIsTimerRunning] = useState(false)
    const [currentTime, setCurrentTime] = useState(15) // 25 minutes default
    const [initialTime, setInitialTime] = useState(15)
    const [timerMode, setTimerMode] = useState("break")
    const [dailyGoal, setDailyGoal] = useState(4) // hours
    const [pomodoroSettings, setPomodoroSettings] = useState(15)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [completedPomodoros, setCompletedPomodoros] = useState(0)
    const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([])
    const intervalRef = useRef<number | undefined>(undefined)
    const tasks = useSelector((state: RootState) => state.tasks.tasks)
    const audioRef = useRef<HTMLAudioElement>(new Audio('/alarm.mp3'))

    const dispatch = useDispatch();


    const increase = () => setInitialTime((prev) => prev + 1);
    const decrease = () => setInitialTime((prev) => (prev > 15 ? prev - 1 : 15));

    // Timer logic
    useEffect(() => {
        if (isTimerRunning && currentTime > 0) {
            intervalRef.current = setInterval(() => {
                setCurrentTime((prev) => prev - 1)
            }, 1000)
        } else {
            clearInterval(intervalRef.current)
            // Timer completed
            if (currentTime === 0 && isTimerRunning) {
                handleTimerComplete()
            }
        }

        return () => clearInterval(intervalRef.current)
    }, [isTimerRunning, currentTime])

    // Handle task completion
    const handleToggleComplete = (taskId: number) => {
        dispatch(toggleComplete(taskId))
        // Remove from selected tasks if completed
        setSelectedTaskIds(prev => prev.filter(id => id !== taskId))
    }

    // Handle task selection for session
    const handleTaskSelect = (taskId: number, isChecked: boolean) => {
        if (isChecked) {
            setSelectedTaskIds(prev => [...prev, taskId])
        } else {
            setSelectedTaskIds(prev => prev.filter(id => id !== taskId))
        }
    }

    const handleDeleteTask = (taskId: number) => {
        dispatch(deleteTask(taskId));
    }

    const handleTimerComplete = () => {
        if (selectedTaskIds.length > 0) {
            selectedTaskIds.forEach(taskId => {
                dispatch(toggleComplete(taskId));
            });
            setSelectedTaskIds([]);
        }

        if (audioRef.current) {
            audioRef.current.play().catch(() => {
            });
        }
    }

    const startTimer = () => {
        setIsTimerRunning(true)
    }

    const pauseTimer = () => {
        setIsTimerRunning(false)
    }

    const resetTimer = () => {
        setIsTimerRunning(false)
        setCurrentTime(initialTime)
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }

    const getTodayStats = () => {
        const today = new Date().toISOString().split("T")[0]
        const todaySessions = sessions.filter(s => s.date === today)
        const totalMinutes = todaySessions.reduce((sum, session) => sum + Math.floor(session.duration / 60), 0)
        const totalHours = totalMinutes / 60

        return {
            sessions: todaySessions.length,
            totalHours: totalHours.toFixed(1),
            subjects: [...new Set(todaySessions.map(s => s.subject))].length,
            progress: Math.min((totalHours / dailyGoal) * 100, 100),
        }
    }

    const getWeeklyStats = () => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)

        const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo)
        const totalMinutes = weekSessions.reduce((sum, session) => sum + Math.floor(session.duration / 60), 0)

        return {
            sessions: weekSessions.length,
            totalHours: (totalMinutes / 60).toFixed(1),
            avgPerDay: (totalMinutes / 60 / 7).toFixed(1),
        }
    }

    const getSubjectBreakdown = () => {
        const today = new Date().toISOString().split("T")[0]
        const todaySessions = sessions.filter(s => s.date === today)

        const breakdown: Record<string, number> = {}
        todaySessions.forEach(session => {
            const subject = session.subjectName || session.subject
            if (!breakdown[subject]) {
                breakdown[subject] = 0
            }
            breakdown[subject] += Math.floor(session.duration / 60)
        })

        return Object.entries(breakdown).map(([subject, minutes]) => ({
            subject,
            minutes,
            hours: (minutes / 60).toFixed(1),
        }))
    }

    const todayStats = getTodayStats()
    const weeklyStats = getWeeklyStats()
    const subjectBreakdown = getSubjectBreakdown()
    const [showTaskList, setShowTaskList] = useState(false)

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <Header />
            <div className="container mx-auto px-4 py-8 max-w-7xl">
                {/* Page Header */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold text-foreground mb-2 ">Time Tracker</h2>
                    <p className="text-muted-foreground">
                        Track your study time and boost productivity with focused sessions
                    </p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Timer Section */}
                    <div className="lg:col-span-2">
                        <Card className="border-border mb-6">
                            <CardHeader className="text-center">
                                <CardTitle className="flex items-center justify-center gap-2">
                                    <Timer className="w-5 h-5" />
                                    {timerMode === "work" ? "Focus Time" :
                                        timerMode === "break" ? "Short Break" : "Long Break"}
                                </CardTitle>
                                <CardDescription>
                                    {timerMode === "work" ? "Time to focus and be productive" :
                                        "Take a break and recharge"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="text-center space-y-6">
                                {/* Timer Display */}
                                <div className="relative">
                                    <div className="flex items-center justify-center gap-2 ">
                                        <div className="text-2xl font-bold border-2 border-border p-2 rounded-md">
                                            {isTimerRunning ? currentTime : initialTime}
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <Button onClick={increase} variant="default" className="px-2 py-1 cursor-pointer">
                                                <ChevronUp size={16} />
                                            </Button>
                                            <Button onClick={decrease} variant="default" className="px-2 py-1 cursor-pointer" disabled={initialTime <= 15}>
                                                <ChevronDown size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <Progress
                                        value={((initialTime - currentTime) / initialTime) * 100}
                                        className="h-2"
                                    />
                                </div>

                                {/* Timer Controls */}
                                <div className="flex items-center justify-center gap-4">
                                    {!isTimerRunning ? (
                                        <Button size="lg" onClick={startTimer} className="bg-primary hover:bg-primary/90">
                                            <Play className="w-5 h-5 mr-2" />
                                            Start
                                        </Button>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <Button size="lg" onClick={pauseTimer} variant="outline">
                                                <Pause className="w-5 h-5 mr-2" />
                                                Pause
                                            </Button>
                                            <Button size="lg" onClick={resetTimer} variant="outline">
                                                <Square className="w-5 h-5 mr-2" />
                                                Reset
                                            </Button>
                                        </div>
                                    )}
                                </div>

                                {/* Pomodoro Counter */}
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-sm text-muted-foreground">Completed today:</span>
                                    <Badge variant="secondary">{completedPomodoros} pomodoros</Badge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Task List Section */}
                        <Card className="border-border mb-8">
                            <CardHeader
                                className="cursor-pointer hover:bg-primary/10 transition-colors rounded-t-lg"
                                onClick={() => setShowTaskList(!showTaskList)}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        My Tasks
                                    </CardTitle>
                                    <Button variant="default" size="icon">
                                        {showTaskList ?
                                            <ChevronDown className="h-4 w-4" /> :
                                            <ChevronRight className="h-4 w-4" />
                                        }
                                    </Button>
                                </div>
                            </CardHeader>
                            {showTaskList && (
                                <CardContent className="p-6">
                                    <div className="space-y-4 cursor-pointer">
                                        {tasks.map((task) => (
                                            <div className="flex items-center gap-2" key={task.id}>
                                                <div className="flex-1">
                                                    <TaskItem
                                                        key={task.id}
                                                        task={task}
                                                        onComplete={() => handleToggleComplete(task.id)}
                                                        onDelete={() => handleDeleteTask(task.id)}
                                                        isSelected={selectedTask?.id === task.id}
                                                    />
                                                </div>
                                                {
                                                    !task.completed && (
                                                        <div className="flex items-center gap-2">
                                                            <Checkbox
                                                                id={`${task.id}`}
                                                                className="w-4 h-4"
                                                                checked={selectedTaskIds.includes(task.id)}
                                                                onCheckedChange={(checked) => handleTaskSelect(task.id, checked as boolean)}
                                                            />
                                                            <label
                                                                htmlFor={`${task.id}`}
                                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                                            >
                                                                Select for session
                                                            </label>
                                                        </div>
                                                    )
                                                }
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            )}
                        </Card>

                        {/* Recent Sessions */}
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle>Recent Sessions</CardTitle>
                                <CardDescription>Your latest study sessions</CardDescription>
                            </CardHeader>
                            <CardContent>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Stats Sidebar */}
                    <div className="space-y-6">
                        {/* Today's Progress */}
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="w-5 h-5" />
                                    Today's Progress
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span>Daily Goal</span>
                                        <span>{todayStats.totalHours}h / {dailyGoal}h</span>
                                    </div>
                                    <Progress value={todayStats.progress} />
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div>
                                        <div className="text-2xl font-bold text-foreground">{todayStats.sessions}</div>
                                        <div className="text-xs text-muted-foreground">Sessions</div>
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-foreground">{todayStats.subjects}</div>
                                        <div className="text-xs text-muted-foreground">Subjects</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Weekly Stats */}
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5" />
                                    Weekly Stats
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 gap-3 text-center">
                                    <div>
                                        <div className="text-xl font-bold text-foreground">{weeklyStats.totalHours}h</div>
                                        <div className="text-xs text-muted-foreground">Total this week</div>
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-foreground">{weeklyStats.avgPerDay}h</div>
                                        <div className="text-xs text-muted-foreground">Average per day</div>
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-foreground">{weeklyStats.sessions}</div>
                                        <div className="text-xs text-muted-foreground">Total sessions</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Subject Breakdown */}
                        <Card className="border-border">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5" />
                                    Today's Subjects
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {subjectBreakdown.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No study sessions today yet
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {subjectBreakdown.map((item, index) => (
                                            <div key={index} className="flex justify-between items-center">
                                                <span className="text-sm font-medium text-foreground">{item.subject}</span>
                                                <Badge variant="secondary">{item.hours}h</Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Study Tip */}
                        <Card className="border-border bg-gradient-to-br from-primary/5 to-secondary/5">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Brain className="w-5 h-5" />
                                    Productivity Tip
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-foreground">
                                    Nghỉ ngơi đều đặn giúp não bộ xử lý thông tin tốt hơn. Hãy tận dụng thời gian nghỉ để đi bộ hoặc uống nước!
                                </p>
                                <p>Sound Effect by
                                    <a
                                        href="https://pixabay.com/users/scottishperson-16626294/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=315339"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >Scottish Guy</a> from
                                    <a href="https://pixabay.com/sound-effects//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=315339"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >Pixabay</a>
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
            <audio ref={audioRef} preload="auto">
                <source src="/alarm.mp3" type="audio/mpeg" />
            </audio>
        </div>
    )
}
