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
    Brain,
    Timer,
    ChevronDown, ChevronRight, ChevronUp
} from "lucide-react"
import Header from "@/_components/Header"
import { useDispatch, useSelector } from "react-redux"
import type { RootState } from "@/store/store"
import { deleteTask, toggleComplete, type Task } from "@/slice/TaskSlice"
import { endSession, type CompletedSession, type AppDispatch } from "@/slice/sessionSlice"
import TaskItem from "@/_components/tasks/TaskItem"
import { Checkbox } from "@/components/ui/checkbox"



export default function TimeTrackerPage() {
    const [selectedTask, setSelectedTask] = useState<Task | null>(null)
    const [isTimerRunning, setIsTimerRunning] = useState(false)
    const [isTimerPausing, setIsTimerPausing] = useState(false)
    const [initialTime, setInitialTime] = useState(15)
    const [currentTime, setCurrentTime] = useState(initialTime) // 15 seconds default for testing
    const [timerMode, setTimerMode] = useState("work")
    const [dailyGoal, setDailyGoal] = useState(4 * 60)
    const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([])
    const [sessionStartTime, setSessionStartTime] = useState<number | null>(null)
    const sessionCompletedRef = useRef(false);
    const [pausedTime, setPausedTime] = useState<number>(0)
    const [localSession, setLocalSession] = useState<{
        id: string;
        startTime: number;
        endTime: number | null;
        totalDuration: number;
        pauseCount: number;
        totalPauseDuration: number;
        breakTime: number;
        listTaskId: number[];
    } | null>(null)

    const intervalRef = useRef<number | undefined>(undefined)
    const tasks = useSelector((state: RootState) => state.tasks.tasks)
    const completedSessions = useSelector((state: RootState) => state.session.completedSessions || [])
    const audioRef = useRef<HTMLAudioElement>(new Audio('/alarm.mp3'))

    const dispatch = useDispatch<AppDispatch>();


    const increase = () => { setInitialTime((prev) => prev + 1); setCurrentTime((prev) => prev + 1) };
    const decrease = () => { setInitialTime((prev) => (prev > 15 ? prev - 1 : 15)); setCurrentTime((prev) => prev > 15 ? prev - 1 : 15) };

    useEffect(() => {
        if (isTimerRunning) {
            intervalRef.current = window.setInterval(() => {
                setCurrentTime((prev) => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current)
                        handleTimerComplete()
                        return 0
                    }
                    return prev - 1
                })

                // Update local session duration
                if (sessionStartTime && localSession) {
                    const duration = Math.floor((Date.now() - localSession.startTime) / 1000) - localSession.totalPauseDuration;
                    setLocalSession({
                        ...localSession,
                        totalDuration: duration > 0 ? duration : 0
                    });
                }
            }, 1000)
        }

        return () => clearInterval(intervalRef.current)
    }, [isTimerRunning, sessionStartTime, localSession])


    // Handle task completion
    const handleToggleComplete = (taskId: number) => {
        dispatch(toggleComplete(taskId))
        // Remove from selected tasks if completed
        setSelectedTaskIds(prev => prev.filter(id => id !== taskId))
    }

    // Handle task selection for session
    const handleTaskSelect = (taskId: number, isChecked: boolean) => {
        if (isChecked) {
            // Add to selected tasks if not already selected
            if (!selectedTaskIds.includes(taskId)) {
                setSelectedTaskIds(prev => [...prev, taskId])
            }
        } else {
            setSelectedTaskIds(prev => prev.filter(id => id !== taskId))
        }
    }

    const handleDeleteTask = (taskId: number) => {
        dispatch(deleteTask(taskId));
    }

    const handleTimerComplete = async () => {
        if (sessionCompletedRef.current) return;
        sessionCompletedRef.current = true;
        const isBreak = timerMode === 'break';

        if (!isBreak) {
            // Only process task completion and session saving for work sessions
            if (selectedTaskIds.length > 0) {
                selectedTaskIds.forEach(taskId => {
                    dispatch(toggleComplete(taskId));
                });
            }

            // End the current work session and save to Redux
            if (localSession) {
                const now = Date.now();
                const totalDuration = initialTime;

                const completedSession = {
                    ...localSession,
                    endTime: now,
                    totalDuration,
                    breakTime: Math.floor(totalDuration / 20) * 5, // 5 seconds break for every 20 seconds of work
                };

                // Dispatch to Redux
                dispatch(endSession(completedSession));
            }
        }

        // Play completion sound
        if (audioRef.current) {
            try {
                await audioRef.current.play();
            } catch (error) {
                console.error('Error playing sound:', error);
            }
        }

        if (isBreak) {
            // Reset timer completely after break
            resetTimer();
        } else {
            // Switch to break mode
            const newMode = 'break';
            setTimerMode(newMode);
            setCurrentTime(30); // 30 seconds break
            setLocalSession(null);
            setSessionStartTime(null);
            setPausedTime(0);
            setSelectedTaskIds([]);
            sessionCompletedRef.current = false; // có thể reset sau khi bắt đầu session mới
        }
    }

    const startTimer = () => {
        if (!sessionStartTime) {
            // Create local session instead of dispatching to Redux
            const newSession = {
                id: Date.now().toString(),
                startTime: Date.now(),
                endTime: null,
                totalDuration: 0,
                pauseCount: 0,
                totalPauseDuration: 0,
                breakTime: 0,
                listTaskId: selectedTaskIds,
            };
            setLocalSession(newSession);
            setSessionStartTime(Date.now());
            sessionCompletedRef.current = false;
            setPausedTime(0);
        } else if (localSession) {
            // Handle resuming from pause
            const pauseDuration = (initialTime - currentTime);
            setLocalSession({
                ...localSession,
                pauseCount: localSession.pauseCount,
                totalPauseDuration: localSession.totalPauseDuration + (pauseDuration || 0),
            });
        }
        setIsTimerRunning(true);
    }

    const pauseTimer = () => {
        setIsTimerRunning(false);
        setIsTimerPausing(true);
        if (sessionStartTime && localSession) {
            const pauseDuration = initialTime - currentTime;
            setLocalSession({
                ...localSession,
                pauseCount: localSession.pauseCount + (pauseDuration > 0 ? 1 : 0),
                totalPauseDuration: localSession.totalPauseDuration + (pauseDuration > 0 ? pauseDuration : 0),
            });
        }
    }

    const resetTimer = () => {
        setIsTimerRunning(false);
        setIsTimerPausing(false);
        setTimerMode('work');
        setCurrentTime(initialTime);
        setSessionStartTime(null);
        setPausedTime(0);
        setLocalSession(null);
    }
    const getTodayStats = () => {
        const todaySessions = completedSessions.length;
        const totalSeconds = completedSessions.reduce((sum, session) => sum + Math.floor(session.totalDuration), 0);

        return {
            sessions: todaySessions + (localSession ? 1 : 0),
            totalSeconds: totalSeconds,
            progress: Math.min((totalSeconds / dailyGoal), 1),
        }
    }

    const todayStats = getTodayStats()
    const [showTaskList, setShowTaskList] = useState<string | null>(null);

    console.log(completedSessions);

    const toggleTaskList = (id: string) => {
        setShowTaskList(prev => prev === id ? null : id);
    };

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
                                    <Badge variant="secondary">
                                        {isTimerRunning || isTimerPausing ? "In progress" : getTodayStats().sessions}
                                        {isTimerRunning || isTimerPausing ? "" : " pomodoros"}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Task List Section */}
                        <Card className="border-border mb-8">
                            <CardHeader
                                className="cursor-pointer hover:bg-primary/10 transition-colors rounded-t-lg"
                                onClick={() => toggleTaskList("tasks")}
                            >
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        My Tasks
                                    </CardTitle>
                                    <Button variant="default" size="icon">
                                        {showTaskList === "tasks" ?
                                            <ChevronDown className="h-4 w-4" /> :
                                            <ChevronRight className="h-4 w-4" />
                                        }
                                    </Button>
                                </div>
                            </CardHeader>
                            {showTaskList === "tasks" && (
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
                            <CardContent className="space-y-4">
                                {completedSessions.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        No completed sessions yet. Start a session to see it here.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {completedSessions.map((session: CompletedSession, index: number) => (
                                            <div key={session.id} className="border rounded-lg">
                                                <div className="flex items-center justify-between p-3">
                                                    <div className="space-y-1">
                                                        <p className="text-sm font-medium flex items-center text-secondary">
                                                            <Timer className="w-4 h-4 mr-1" /> Session
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Date Start: {new Date(session.startTime).toLocaleString()}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium">
                                                            {Math.floor(session.totalDuration / 60)}m {session.totalDuration % 60}s
                                                        </p>
                                                        <p className="text-xs text-muted-foreground font-bold">
                                                            {session.pauseCount} pause(s)
                                                        </p>
                                                    </div>
                                                </div>
                                                {session.listTaskId?.length > 0 && (
                                                    <div className="p-4">
                                                        <div className="p-2 gap-3 flex cursor-pointer" onClick={() => toggleTaskList(session.id)}>
                                                            <p className="font-bold">List Task Completed
                                                            </p>
                                                            <span className="text-blue-500">{tasks.filter(task => session.listTaskId?.includes(task.id)).length >= 1 ? tasks.filter(task => session.listTaskId?.includes(task.id)).length : ""}</span>
                                                            <Button variant="default" size="small" className="cursor-pointer">
                                                                {showTaskList === session.id ?
                                                                    <ChevronDown className="h-4 w-4" /> :
                                                                    <ChevronRight className="h-4 w-4" />
                                                                }
                                                            </Button>
                                                        </div>
                                                        <div className="flex flex-col gap-3">
                                                            {
                                                                tasks
                                                                    .filter(task => session.listTaskId?.includes(task.id))
                                                                    .map((task) => (
                                                                        <div key={session.id}>
                                                                            {showTaskList === session.id && (
                                                                                <CardContent>
                                                                                    <TaskItem
                                                                                        key={task.id}
                                                                                        task={task}
                                                                                    />
                                                                                </CardContent>
                                                                            )}
                                                                        </div>
                                                                    ))
                                                            }
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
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
                                        <span>{todayStats.totalSeconds}s / {dailyGoal}s</span>
                                    </div>
                                    <Progress value={todayStats.progress * 100} className="h-2" />
                                </div>
                                <div className="grid grid-cols-1 gap-4 text-center">
                                    <div>
                                        <div className="text-2xl font-bold text-foreground">
                                            {isTimerRunning || isTimerPausing ? "In progress" : todayStats.sessions}
                                        </div>
                                        <div className="text-xs text-muted-foreground">Sessions</div>
                                    </div>
                                </div>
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
