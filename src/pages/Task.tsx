
import { useRef, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  BookOpen, Users, Target, Plus, AlertCircle, Search, Trash2, X,
  Calendar, ArrowRight, Star, CheckCircle2
} from "lucide-react"
import Header from "@/_components/Header"
import TaskList from "@/_components/tasks/TaskList"
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "../store/store"
import { addTask, toggleComplete, deleteTask, updateTask } from "../slice/TaskSlice";
import type { Task } from "../slice/TaskSlice";
import { dateToString, dateToInputValue } from "../lib/dateUtils";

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
  const [newStepTitle, setNewStepTitle] = useState("")
  const [tempTitle, setTempTitle] = useState(selectedTask?.title || "");
  const inputRef = useRef<HTMLInputElement>(null);
  const [newTask, setNewTask] = useState({
    title: "",
    subject: "",
    priority: "",
    dueDate: new Date(),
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

  // useEffect(() => {
  //   if (selectedTask) {
  //     setTempTitle(selectedTask.title);
  //   }
  // }, [selectedTask]);


  // Filter tasks based on search and filters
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
  }

  const handleToggleComplete = (taskId: number) => {
    dispatch(toggleComplete(taskId));
  }

  const handleDeleteTask = (taskId: number) => {
    dispatch(deleteTask(taskId));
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
      setSelectedTask(updatedTask)
    }
  }


  const addStep = () => {
    if (!newStepTitle.trim() || !selectedTask) return

    const newStep = {
      id: Date.now(),
      title: newStepTitle.trim(),
      completed: false,
    }

    const updatedSteps = [...(selectedTask.listStep || []), newStep]
    updateSelectedTask({ listStep: updatedSteps })
    setNewStepTitle("")
  }

  const toggleStepCompletion = (stepId: number) => {
    if (!selectedTask) return

    const updatedSteps = selectedTask.listStep.map((step: any) =>
      step.id === stepId ? { ...step, completed: !step.completed } : step,
    )
    updateSelectedTask({ listStep: updatedSteps })
  }

  const deleteStep = (stepId: number) => {
    if (!selectedTask) return

    const updatedSteps = selectedTask.listStep.filter((step: any) => step.id !== stepId)
    updateSelectedTask({ listStep: updatedSteps })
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
            <Button onClick={() => setIsAddDialogOpen(true)} className="cursor-pointer">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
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
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewTask({ ...newTask, title: e.target.value })
                  }
                  placeholder="Enter task title..."
                />
              </div>
              {/* Subject & Type */}
              <div className="grid grid-cols-2 gap-4">
                {/* Subject */}
                <div className="grid gap-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Select
                    value={newTask.subject}
                    onValueChange={(value: string) =>
                      setNewTask({ ...newTask, subject: value })
                    }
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
                {/* Type */}
                <div className="grid gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Select
                    value={newTask.type}
                    onValueChange={(value: string) =>
                      setNewTask({ ...newTask, type: value })
                    }
                  >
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

              {/* Priority & Due Date */}
              <div className="grid grid-cols-2 gap-4">
                {/* Priority */}
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newTask.priority}
                    onValueChange={(value: string) =>
                      setNewTask({ ...newTask, priority: value })
                    }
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

                {/* Due Date */}
                <div className="grid gap-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={
                      newTask.dueDate
                        ? dateToString(newTask.dueDate)
                        : ""
                    }
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setNewTask({ ...newTask, dueDate: new Date(e.target.value) })
                    }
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
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewTask({
                      ...newTask,
                      estimatedHours: Number.parseInt(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="cursor-pointer">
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
            <div className="flex gap-6">
              <div className={`${selectedTask ? "flex-1" : "w-full gap-3"}`}>
                <TaskList
                  tasks={filteredTasks}
                  selectedTask={selectedTask}
                  onSelect={handleTaskClick}
                  onComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onContextMenu={handleRightClick}
                />
              </div>
              {selectedTask && (
                <div className="w-96 bg-card border-l border-border">
                  <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-foreground text-lg">Task Details</h3>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 cursor-pointer" onClick={() => setSelectedTask(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium">Title <span className="text-red-500">*</span></Label>
                        <Input
                          ref={inputRef}
                          value={selectedTask.title}
                          onChange={(e) => updateSelectedTask({ title: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              inputRef.current?.blur();
                            }
                          }}
                          className="mt-1 bg-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label className="text-sm font-medium">Subject</Label>
                          <Select
                            value={selectedTask.subject}
                            onValueChange={(value) => updateSelectedTask({ subject: value })}
                          >
                            <SelectTrigger className="mt-1 cursor-pointer bg-white">
                              <SelectValue placeholder="Select subject" />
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
                            <SelectTrigger className="mt-1 cursor-pointer bg-white">
                              <SelectValue placeholder="Select priority" />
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
                          value={dateToInputValue(selectedTask.dueDate)}
                          onChange={(e) => updateSelectedTask({ dueDate: new Date(e.target.value) })}
                          className="mt-1 bg-white cursor-pointer"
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
                          className="mt-1 bg-white cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Steps</Label>

                      {selectedTask.listStep && selectedTask.listStep.length > 0 && (
                        <div className="space-y-2 grid">
                          {selectedTask.listStep.map((step) => (
                            <div key={step.id} className="flex items-center bg-white justify-between group hover:bg-gray-100 p-1 m-1 rounded-md border">
                              <div className="flex items-center space-x-2 flex-1 p-1">
                                <Checkbox
                                  checked={step.completed}
                                  onCheckedChange={() => toggleStepCompletion(step.id)}
                                  className="rounded-sm"
                                />
                                <span className={`text-sm ${step.completed ? "line-through text-muted-foreground" : ""}`}>
                                  {step.title}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteStep(step.id);
                                }}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add new step */}
                      <div className="flex items-center space-x-2 bg-white">
                        <Button variant="primary" className="cursor-pointer" size="sm" onClick={addStep} disabled={!newStepTitle.trim()}>
                          <Plus className="w-4 h-4" />
                        </Button>
                        <Input
                          placeholder="Add a step"
                          value={newStepTitle}
                          onChange={(e) => setNewStepTitle(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && addStep()}
                          className="text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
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
            </div>
          )}
          {contextMenu.show && (
            <div
              ref={contextMenuRef}
              className="fixed bg-popover/95 backdrop-blur-sm border border-border rounded-md shadow-xl py-1 z-50 min-w-[200px]"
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
      </div>
    </div>
  )
}
