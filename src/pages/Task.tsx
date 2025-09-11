
import { useRef, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Clock, BookOpen, Users, Target, Plus, CheckCircle2, AlertCircle, Search, Edit, Trash2, X,
  Calendar,
  MoreHorizontal,
  ArrowRight, Star
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import Header from "@/_components/Header"
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store/store"
import { addTask, toggleComplete, deleteTask, updateTask } from "../slice/TaskSlice";
import type { Task } from "../slice/TaskSlice";


// Mock data for tasks
const initialTasks = [
  {
    id: 1,
    title: "Bài tập Cấu trúc dữ liệu - Chương 3",
    description: "Hoàn thành các bài tập về cây nhị phân và thuật toán duyệt cây",
    subject: "CTDL",
    subjectName: "Cấu trúc dữ liệu",
    priority: "high",
    dueDate: "2024-01-15",
    completed: false,
    type: "assignment",
    estimatedHours: 4,
    listStep: [],
  },
  {
    id: 2,
    title: "Thuyết trình nhóm - Quản lý dự án",
    description: "Chuẩn bị slide thuyết trình về phương pháp Agile trong quản lý dự án phần mềm",
    subject: "QLDA",
    subjectName: "Quản lý dự án",
    priority: "medium",
    dueDate: "2024-01-18",
    completed: true,
    type: "presentation",
    estimatedHours: 6,
    listStep: [],
  },
  {
    id: 3,
    title: "Báo cáo thực hành - Mạng máy tính",
    description: "Viết báo cáo về bài thực hành cấu hình router và switch",
    subject: "MMT",
    subjectName: "Mạng máy tính",
    priority: "high",
    dueDate: "2024-01-16",
    completed: false,
    type: "report",
    estimatedHours: 3,
    listStep: [],
  },
  {
    id: 4,
    title: "Bài tập về nhà - Toán rời rạc",
    description: "Giải các bài tập về lý thuyết đồ thị và cây khung",
    subject: "TRR",
    subjectName: "Toán rời rạc",
    priority: "low",
    dueDate: "2024-01-20",
    completed: true,
    type: "homework",
    estimatedHours: 2,
    listStep: [],
  },
  {
    id: 5,
    title: "Đồ án cuối kỳ - Lập trình Web",
    description: "Xây dựng website thương mại điện tử sử dụng React và Node.js",
    subject: "LTW",
    subjectName: "Lập trình Web",
    priority: "high",
    dueDate: "2024-01-25",
    completed: false,
    type: "project",
    estimatedHours: 20,
    listStep: [],
  },
  {
    id: 6,
    title: "Kiểm tra giữa kỳ - Cơ sở dữ liệu",
    description: "Ôn tập các chương về thiết kế CSDL và SQL",
    subject: "CSDL",
    subjectName: "Cơ sở dữ liệu",
    priority: "high",
    dueDate: "2024-01-22",
    completed: false,
    type: "exam",
    estimatedHours: 8,
    listStep: [],
  },
]

const subjects = [
  { code: "CTDL", name: "Cấu trúc dữ liệu" },
  { code: "QLDA", name: "Quản lý dự án" },
  { code: "MMT", name: "Mạng máy tính" },
  { code: "TRR", name: "Toán rời rạc" },
  { code: "LTW", name: "Lập trình Web" },
  { code: "CSDL", name: "Cơ sở dữ liệu" },
]

const taskTypes = [
  { value: "assignment", label: "Bài tập" },
  { value: "project", label: "Đồ án" },
  { value: "presentation", label: "Thuyết trình" },
  { value: "report", label: "Báo cáo" },
  { value: "homework", label: "Bài về nhà" },
  { value: "exam", label: "Kiểm tra" },
]

interface ContextMenuState {
  show: boolean;
  x: number;
  y: number;
  task: Task | null;
}

export default function Task() {
  // const [tasks, setTasks] = useState(initialTasks)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSubject, setFilterSubject] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ show: false, x: 0, y: 0, task: null })
  const contextMenuRef = useRef<HTMLDivElement>(null)
  const tasks = useSelector((state: RootState) => state.tasks.tasks ?? []);
  const dispatch = useDispatch();
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    subject: "",
    priority: "",
    dueDate: "",
    type: "",
    estimatedHours: 1,
    listStep: [],
  })

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(event.target)) {
        setContextMenu({ show: false, x: 0, y: 0, task: null })
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Filter tasks based on search and filters
  const filteredTasks = (tasks || []).filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSubject = filterSubject === "all" || task.subject === filterSubject
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "completed" && task.completed) ||
      (filterStatus === "pending" && !task.completed)

    return matchesSearch && matchesSubject && matchesPriority && matchesStatus
  })

  const handleAddTask = () => {
    dispatch(
      addTask({
        id: Date.now(),
        title: newTask.title,
        description: newTask.description,
        dueDate: newTask.dueDate,
        priority: newTask.priority,
        completed: false,
        type: newTask.type,
        subject: newTask.subject,
        subjectName: subjects.find((s) => s.code === newTask.subject)?.name || "",
        estimatedHours: newTask.estimatedHours,
      })
    );
    setIsAddDialogOpen(false)
  }

  const handleToggleComplete = (taskId: number) => {
    dispatch(toggleComplete(taskId));
  }

  const handleDeleteTask = (taskId: number) => {
    dispatch(deleteTask(taskId));
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-destructive text-destructive-foreground"
      case "medium":
        return "bg-accent text-accent-foreground"
      case "low":
        return "bg-muted text-muted-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "project":
        return <Target className="w-4 h-4" />
      case "presentation":
        return <Users className="w-4 h-4" />
      case "exam":
        return <AlertCircle className="w-4 h-4" />
      default:
        return <BookOpen className="w-4 h-4" />
    }
  }

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task)
    setContextMenu({ show: false, x: 0, y: 0, task: null })
  }

  const handleRightClick = (e: React.MouseEvent, task: Task) => {
    e.preventDefault()
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      task: task,
    })
  }

  const handleContextMenuAction = (action: any, task: Task | null) => {
    if (!task) return
    
    switch (action) {
      case "addToMyDay":
        console.log("Add to My Day:", task.title)
        break
      case "markImportant":
        console.log("Mark as important:", task.title)
        break
      case "markCompleted":
        handleToggleComplete(task.id)
        break
      case "dueToday":
        const today = new Date().toISOString().split("T")[0]
        updateSelectedTask({
          ...task,
          dueDate: today
        })
        break
      case "dueTomorrow":
        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1)
        const tomorrowStr = tomorrow.toISOString().split("T")[0]
        updateSelectedTask({
          ...task,
          dueDate: tomorrowStr
        })
        break
      case "delete":
        handleDeleteTask(task.id)
        break
    }
    setContextMenu({ show: false, x: 0, y: 0, task: null })
  }

  const updateSelectedTask = (updates: any) => {
    if (selectedTask) {
      const updatedTask = { ...selectedTask, ...updates }
      dispatch(updateTask(updatedTask))
      setSelectedTask(updates)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">Task Manager</h2>
              <p className="text-muted-foreground">Organize and track your assignments, projects, and deadlines</p>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild className="cursor-pointer">
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Add New Task</DialogTitle>
                  <DialogDescription>Create a new assignment or task to track your progress.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
                    <Input
                      id="title"
                      value={newTask.title}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTask({ ...newTask, title: e.target.value })}
                      placeholder="Enter task title..."
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newTask.description}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewTask({ ...newTask, description: e.target.value })}
                      placeholder="Describe the task..."
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Select
                        value={newTask.subject}
                        onValueChange={(value: string) => setNewTask({ ...newTask, subject: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map((subject) => (
                            <SelectItem key={subject.code} value={subject.code}>
                              {subject.code} - {subject.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="type">Type</Label>
                      <Select value={newTask.type} onValueChange={(value: string) => setNewTask({ ...newTask, type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {taskTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="priority">Priority</Label>
                      <Select
                        value={newTask.priority}
                        onValueChange={(value: string) => setNewTask({ ...newTask, priority: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        value={newTask.dueDate}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="estimatedHours">Estimated Hours</Label>
                    <Input
                      id="estimatedHours"
                      type="number"
                      min="1"
                      max="100"
                      value={newTask.estimatedHours}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTask({ ...newTask, estimatedHours: Number.parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="cursor-pointer" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button className="cursor-pointer" onClick={handleAddTask} disabled={!newTask.title || !newTask.subject}>
                    Add Task
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>



        {/* Filters and Search */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search tasks..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterSubject} onValueChange={setFilterSubject}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.code} value={subject.code}>
                      {subject.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Tasks Grid */}
        <div className="grid gap-4">
          {filteredTasks.length === 0 ? (
            <Card className="border-border">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No tasks found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {searchTerm || filterSubject !== "all" || filterPriority !== "all" || filterStatus !== "all"
                    ? "Try adjusting your search or filters"
                    : "Create your first task to get started"}
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="flex gap-6">
              <div className={`${selectedTask ? "flex-1" : "w-full gap-3"}`}>
                <div className="grid gap-4 cursor-pointer">
                  {filteredTasks.map((task) => {
                    const daysUntilDue = getDaysUntilDue(task.dueDate)
                    const isOverdue = daysUntilDue < 0
                    const isDueSoon = daysUntilDue <= 2 && daysUntilDue >= 0

                    return (
                      <Card
                        key={task.id}
                        className={`border-border transition-all hover:shadow-md ${task.completed ? "opacity-75" : ""}
                    ${selectedTask?.id === task.id ? "ring-2 ring-primary" : ""}
                    
                    `}
                        onClick={() => handleTaskClick(task)}
                        onContextMenu={(e) => handleRightClick(e, task)}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-4 flex-1">
                              <button
                                onClick={() => handleToggleComplete(task.id)}
                                className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${task.completed
                                  ? "bg-primary border-primary text-primary-foreground"
                                  : "border-muted-foreground hover:border-primary"
                                  }`}
                              >
                                {task.completed && <CheckCircle2 className="w-3 h-3" />}
                              </button>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3
                                    className={`font-semibold text-foreground ${task.completed ? "line-through text-muted-foreground" : ""
                                      }`}
                                  >
                                    {task.title}
                                  </h3>
                                  <div className="flex items-center gap-1">{getTypeIcon(task.type)}</div>
                                </div>
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{task.description}</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge variant="secondary" className="text-xs">
                                    {task.subject} - {task.subjectName}
                                  </Badge>
                                  <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>
                                    {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    {taskTypes.find((t) => t.value === task.type)?.label}
                                  </Badge>
                                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Clock className="w-3 h-3" />
                                    {task.estimatedHours}h
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <div
                                className={`text-sm font-medium ${isOverdue ? "text-destructive" : isDueSoon ? "text-accent" : "text-muted-foreground"
                                  }`}
                              >
                                {isOverdue
                                  ? `Overdue ${Math.abs(daysUntilDue)} days`
                                  : daysUntilDue === 0
                                    ? "Due today"
                                    : daysUntilDue === 1
                                      ? "Due tomorrow"
                                      : `Due in ${daysUntilDue} days`}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(task.dueDate).toLocaleDateString("vi-VN")}
                              </div>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  onClick={() => handleDeleteTask(task.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
              {selectedTask && (
                <div className="w-96 bg-card border-l border-border transition-all duration-300 ease-out transform 
                animate-fadeInSlideRight"
                  style={{
                    animation: 'fadeInSlideRight 0.5s ease-out forwards'
                  }}>
                  <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-foreground text-lg">Task Details</h3>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setSelectedTask(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium">Title</Label>
                        <Input
                          value={selectedTask.title}
                          onChange={(e) => updateSelectedTask({ title: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-medium">Description</Label>
                        <Textarea
                          value={selectedTask.description}
                          onChange={(e) => updateSelectedTask({ description: e.target.value })}
                          className="mt-1"
                          rows={3}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-sm font-medium">Subject</Label>
                          <Select
                            value={selectedTask.subject}
                            onValueChange={(value) => updateSelectedTask({ subject: value })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {subjects.map((subject) => (
                                <SelectItem key={subject.code} value={subject.code}>
                                  {subject.code}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Priority</Label>
                          <Select
                            value={selectedTask.priority}
                            onValueChange={(value) => updateSelectedTask({ priority: value })}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium">Due Date</Label>
                        <Input
                          type="date"
                          value={selectedTask.dueDate}
                          onChange={(e) => updateSelectedTask({ dueDate: e.target.value })}
                          className="mt-1"
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-medium">Estimated Hours</Label>
                        <Input
                          type="number"
                          min="1"
                          max="100"
                          value={selectedTask.estimatedHours}
                          onChange={(e) => updateSelectedTask({ estimatedHours: Number.parseInt(e.target.value) })}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                        <Plus className="w-4 h-4 mr-2" />
                        Add step
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start bg-transparent"
                        onClick={() => handleContextMenuAction("addToMyDay", selectedTask)}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Add to My Day
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              {contextMenu.show && (
                <div
                  ref={contextMenuRef}
                  className={`
            fixed bg-popover/95 backdrop-blur-sm border border-border rounded-md shadow-xl py-1 z-50 min-w-[200px]
            animate-in fade-in slide-in-from-top-2 duration-200
          `}
                  style={{
                    left: contextMenu.x,
                    top: contextMenu.y,
                  }}
                >
                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => handleContextMenuAction("addToMyDay", contextMenu.task)}
                  >
                    <Calendar className="w-4 h-4" />
                    Add to My Day
                    <span className="ml-auto text-xs text-muted-foreground">Ctrl+T</span>
                  </button>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => handleContextMenuAction("markImportant", contextMenu.task)}
                  >
                    <Star className="w-4 h-4" />
                    Mark as important
                  </button>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => handleContextMenuAction("markCompleted", contextMenu.task)}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark as completed
                    <span className="ml-auto text-xs text-muted-foreground">Ctrl+D</span>
                  </button>

                  <div className="border-t border-border my-1"></div>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => handleContextMenuAction("dueToday", contextMenu.task)}
                  >
                    <Calendar className="w-4 h-4" />
                    Due today
                  </button>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => handleContextMenuAction("dueTomorrow", contextMenu.task)}
                  >
                    <Calendar className="w-4 h-4" />
                    Due tomorrow
                  </button>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => console.log("Pick a date")}
                  >
                    <Calendar className="w-4 h-4" />
                    Pick a date
                  </button>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground flex items-center gap-2"
                    onClick={() => console.log("Move task to...")}
                  >
                    <ArrowRight className="w-4 h-4" />
                    Move task to...
                  </button>

                  <div className="border-t border-border my-1"></div>

                  <button
                    className="w-full px-3 py-2 text-left text-sm hover:bg-destructive hover:text-destructive-foreground flex items-center gap-2 text-destructive"
                    onClick={() => handleContextMenuAction("delete", contextMenu.task)}
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete task
                    <span className="ml-auto text-xs">Delete</span>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Summary Stats */}
        {filteredTasks.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-foreground">
                  {filteredTasks.filter((t) => !t.completed).length}
                </div>
                <div className="text-sm text-muted-foreground">Pending Tasks</div>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-foreground">
                  {filteredTasks.filter((t) => t.completed).length}
                </div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-foreground">
                  {filteredTasks.filter((t) => getDaysUntilDue(t.dueDate) <= 2 && !t.completed).length}
                </div>
                <div className="text-sm text-muted-foreground">Due Soon</div>
              </CardContent>
            </Card>
            <Card className="border-border">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-foreground">
                  {filteredTasks.reduce((sum, task) => sum + task.estimatedHours, 0)}h
                </div>
                <div className="text-sm text-muted-foreground">Total Hours</div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
