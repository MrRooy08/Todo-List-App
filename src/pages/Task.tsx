
import { useState } from "react"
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
import { Clock, BookOpen, Users, Target, Plus, CheckCircle2, AlertCircle, Search, Edit, Trash2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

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

export default function Task() {
  const [tasks, setTasks] = useState(initialTasks)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSubject, setFilterSubject] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    subject: "",
    priority: "medium",
    dueDate: "",
    type: "assignment",
    estimatedHours: 1,
  })

  // Filter tasks based on search and filters
  const filteredTasks = tasks.filter((task) => {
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
    const task = {
      id: Date.now(),
      ...newTask,
      subjectName: subjects.find((s) => s.code === newTask.subject)?.name || "",
      completed: false,
    }
    setTasks([...tasks, task])
    setNewTask({
      title: "",
      description: "",
      subject: "",
      priority: "medium",
      dueDate: "",
      type: "assignment",
      estimatedHours: 1,
    })
    setIsAddDialogOpen(false)
  }

  const handleToggleComplete = (taskId: number) => {
    setTasks(tasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task)))
  }

  const handleDeleteTask = (taskId: number) => {
    setTasks(tasks.filter((task) => task.id !== taskId))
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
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
                      <Label htmlFor="title">Title</Label>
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
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddTask} disabled={!newTask.title || !newTask.subject}>
                      Add Task
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Avatar>
                <AvatarImage src="/placeholder.svg" alt="User" />
                <AvatarFallback className="bg-secondary text-secondary-foreground">MA</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Task Manager</h2>
          <p className="text-muted-foreground">Organize and track your assignments, projects, and deadlines</p>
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
            filteredTasks.map((task) => {
              const daysUntilDue = getDaysUntilDue(task.dueDate)
              const isOverdue = daysUntilDue < 0
              const isDueSoon = daysUntilDue <= 2 && daysUntilDue >= 0

              return (
                <Card
                  key={task.id}
                  className={`border-border transition-all hover:shadow-md ${task.completed ? "opacity-75" : ""}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <button
                          onClick={() => handleToggleComplete(task.id)}
                          className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                            task.completed
                              ? "bg-primary border-primary text-primary-foreground"
                              : "border-muted-foreground hover:border-primary"
                          }`}
                        >
                          {task.completed && <CheckCircle2 className="w-3 h-3" />}
                        </button>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3
                              className={`font-semibold text-foreground ${
                                task.completed ? "line-through text-muted-foreground" : ""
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
                          className={`text-sm font-medium ${
                            isOverdue ? "text-destructive" : isDueSoon ? "text-accent" : "text-muted-foreground"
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
            })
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
