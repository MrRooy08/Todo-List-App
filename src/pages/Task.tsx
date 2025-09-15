
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  BookOpen, Plus, Search,
  MoreVertical
} from "lucide-react"
import Header from "@/_components/Header"
import TaskList from "@/_components/tasks/TaskList"
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store/store"
import { addTask } from "../slice/TaskSlice";
import type { Task } from "../slice/TaskSlice";
import { dateToInputValue } from "../lib/dateUtils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useNavigate } from "react-router-dom"

const taskTypes = [
  { value: "assignment", label: "Bài tập" },
  { value: "project", label: "Đồ án" },
  { value: "presentation", label: "Thuyết trình" },
  { value: "report", label: "Báo cáo" },
  { value: "homework", label: "Bài về nhà" },
  { value: "exam", label: "Kiểm tra" },
]

export default function Task() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterSubject, setFilterSubject] = useState("all")
  const [filterPriority, setFilterPriority] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const tasks = useSelector((state: RootState) => state.tasks.tasks ?? []);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const subjects = useSelector((state: RootState) => state.subjects.subjects);
  const [newTask, setNewTask] = useState({
    title: "",
    subject: "",
    priority: "",
    dueDate: new Date(),
    type: "",
    estimatedHours: 1,
    listStep: [],
  })
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject === "all" || task.subject === filterSubject;
    const matchesPriority = filterPriority === "all" || task.priority === filterPriority;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "completed" && task.completed) ||
      (filterStatus === "pending" && !task.completed);

    return matchesSearch && matchesSubject && matchesPriority && matchesStatus;
  });

  const handleAddTask = () => {
    dispatch(
      addTask({
        id: Date.now(),
        title: newTask.title,
        dueDate: newTask.dueDate,
        priority: newTask.priority,
        completed: false,
        type: newTask.type,
        subject: newTask.subject,
        subjectName: subjects.find((s) => s.code === newTask.subject)?.name || "",
        estimatedHours: newTask.estimatedHours,
        listStep: [],
      })
    );
    setIsAddDialogOpen(false)
    resetAddTaskForm();
  }


  const resetAddTaskForm = () => {
    setNewTask({
      title: "",
      subject: "",
      priority: "",
      dueDate: new Date(),
      type: "",
      estimatedHours: 1,
      listStep: [],
    })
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
            <div className="flex items-center gap-1">
              <Button onClick={() => setIsAddDialogOpen(true)} className="cursor-pointer">
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="cris" className="p-2 hover:text-primary cursor-pointer">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-full">
                  <DropdownMenuLabel>Settings</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/setting")}>
                    ✏️ Manage Categories
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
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
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Task</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {/* Title */}
              <div className="grid gap-2">
                <Label htmlFor="title">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Enter task title..."
                />
              </div>

              {/* Subject & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Select
                    value={newTask.subject}
                    onValueChange={(value) => setNewTask({ ...newTask, subject: value })}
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
                  <Select
                    value={newTask.type}
                    onValueChange={(value) => setNewTask({ ...newTask, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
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

              {/* Priority & Due Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newTask.priority}
                    onValueChange={(value) => setNewTask({ ...newTask, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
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
                    type="datetime-local"
                    value={
                      newTask.dueDate
                        ? (() => {
                          const date = typeof newTask.dueDate === "string" ? new Date(newTask.dueDate) : newTask.dueDate
                          return (
                            dateToInputValue(date) +
                            "T" +
                            String(date.getHours()).padStart(2, "0") +
                            ":" +
                            String(date.getMinutes()).padStart(2, "0")
                          )
                        })()
                        : ""
                    }
                    onChange={(e) => setNewTask({ ...newTask, dueDate: new Date(e.target.value) })}
                  />
                </div>
              </div>

              {/* Estimated Hours */}
              <div className="grid gap-2">
                <Label htmlFor="estimatedHours">Estimated Hours</Label>
                <Input
                  id="estimatedHours"
                  type="number"
                  min={1}
                  max={100}
                  value={newTask.estimatedHours}
                  onChange={(e) => setNewTask({ ...newTask, estimatedHours: Number.parseInt(e.target.value) })}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddTask} disabled={!newTask.title || !newTask.subject} className="cursor-pointer">
                Add Task
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
            <TaskList
              tasks={filteredTasks}
            />
          )}
        </div>
      </div>
    </div>
  )
}
