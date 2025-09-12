import type { Task } from "@/slice/TaskSlice";
import TaskItem from "./TaskItem";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { addTask, toggleComplete, deleteTask, updateTask } from "@/slice/TaskSlice";
import { useDispatch } from "react-redux";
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
import { dateToString, dateToInputValue } from "@/lib/dateUtils";


type TaskListProps = {
  tasks: Task[];
};

interface ContextMenuState {
  show: boolean;
  x: number;
  y: number;
  task: Task | null;
}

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

export default function TaskList({
  tasks,
}: TaskListProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({ show: false, x: 0, y: 0, task: null })
  const contextMenuRef = useRef<HTMLDivElement>(null)
  const [newStepTitle, setNewStepTitle] = useState("")
  const [tempTitle, setTempTitle] = useState(selectedTask?.title || "");
  const inputRef = useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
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
    <div className="flex gap-6">
      <div className={`${selectedTask ? "flex-1" : "w-full gap-3"}`}>
        <div className="grid gap-4 cursor-pointer">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isSelected={selectedTask?.id === task.id}
              onSelect={handleTaskClick}
              onComplete={handleToggleComplete}
              onDelete={handleDeleteTask}
              onContextMenu={handleRightClick}
            />
          ))}
        </div>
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

  );
}


