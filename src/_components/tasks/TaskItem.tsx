import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    CheckCircle2,
    Clock,
    Trash2,
    BookOpen,
    Users,
    Target,
    AlertCircle,
    CheckSquare
} from "lucide-react";
import type { Task } from "@/slice/TaskSlice";
import type { MouseEvent } from "react";

const taskTypes = [
    { value: "assignment", label: "Bài tập" },
    { value: "project", label: "Đồ án" },
    { value: "presentation", label: "Thuyết trình" },
    { value: "report", label: "Báo cáo" },
    { value: "homework", label: "Bài về nhà" },
    { value: "exam", label: "Kiểm tra" },
];

const getCompletedStepsCount = (steps: any) => {
    if (!steps || steps.length === 0) return null
    const completed = steps.filter((step: any) => step.completed).length
    return { completed, total: steps.length }
}

function getPriorityColor(priority: string) {
    switch (priority) {
        case "high":
            return "bg-destructive text-destructive-foreground";
        case "medium":
            return "bg-gradient-to-r from-amber-100 to-amber-200 text-amber-700";
        case "low":
            return "bg-gradient-to-r from-gray-100 to-gray-300 text-gray-800";
        default:
            return "bg-muted text-muted-foreground";
    }
}

function getTypeIcon(type: string) {
    switch (type) {
        case "project":
            return <Target className="w-4 h-4" />;
        case "presentation":
            return <Users className="w-4 h-4" />;
        case "exam":
            return <AlertCircle className="w-4 h-4" />;
        default:
            return <BookOpen className="w-4 h-4" />;
    }
}

function getDaysUntilDue(dueDate: Date) {
    const today = new Date();
    const due = new Date(dueDate);
    
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const dueStart = new Date(due.getFullYear(), due.getMonth(), due.getDate());
    
    const diffTime = dueStart.getTime() - todayStart.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

export type TaskItemProps = {
    task: Task;
<<<<<<< Updated upstream
    isSelected: boolean;
    onComplete: (id: number) => void;
    onDelete: (id: number) => void;
    onSelect: (task: Task) => void;
    onContextMenu: (e: MouseEvent, task: Task) => void;
=======
    isSelected?: boolean;
    onComplete?: (id: number) => void;
    onDelete?: (id: number) => void;
    onSelect?: (task: Task) => void;
    onContextMenu?: (e: MouseEvent, task: Task) => void;
>>>>>>> Stashed changes
};

export default function TaskItem({
    task,
    isSelected,
    onComplete,
    onDelete,
    onSelect,
    onContextMenu
}: TaskItemProps) {
    console.log(task)
    const daysUntilDue = getDaysUntilDue(task.dueDate);
    const isOverdue = daysUntilDue < 0;
    const isDueSoon = daysUntilDue <= 2 && daysUntilDue >= 0;

    return (
        <div>
            <Card
                key={task.id}
                className={`border-border transition-all hover:shadow-md ${task.completed ? "opacity-75" : ""
                    } ${isSelected ? "ring-2 ring-primary" : ""}`}
                onClick={() => onSelect(task)}
                onContextMenu={(e) => onContextMenu(e, task)}
            >
                <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onComplete?.(task.id);
                                }}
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
                                <div className="flex items-center gap-2 flex-wrap">
                                    <Badge variant="secondary" className="text-xs">
                                        {task.subject} - {task.subjectName}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className={`text-xs ${getPriorityColor(task.priority)}`}
                                    >
                                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                                    </Badge>
                                    <Badge variant="outline" className="text-xs">
                                        {taskTypes.find((t) => t.value === task.type)?.label}
                                    </Badge>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <Clock className="w-3 h-3" />
                                        {task.estimatedHours}h
                                    </div>
                                    {(() => {
                                        const stepsCount = getCompletedStepsCount(task.listStep)
                                        return stepsCount ? (
                                            <div className="flex items-center text-xs text-muted-foreground">
                                                <CheckSquare className="w-3 h-3 mr-1" />
                                                {stepsCount.completed} of {stepsCount.total}
                                            </div>
                                        ) : null
                                    })()}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <div
                                className={`text-sm font-medium ${isOverdue ? "text-destructive" : isDueSoon ? "text-accent" : "text-muted-foreground"}`}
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
                                {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ""}
                            </div>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Bạn có chắc chắn muốn xoá task này?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Hành động này không thể hoàn tác. Task sẽ bị xoá vĩnh viễn khỏi danh sách.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                                        <AlertDialogAction
                                            className="bg-destructive hover:bg-destructive/70 text-destructive-foreground"
                                            onClick={() => onDelete?.(task.id)}
                                        >
                                            Xoá
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}



