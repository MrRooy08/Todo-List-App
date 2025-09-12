import type { Task } from "@/slice/TaskSlice";
import TaskItem from "./TaskItem";
import type { MouseEvent } from "react";

type TaskListProps = {
  tasks: Task[];
  selectedTask: Task | null;
  onSelect: (task: Task) => void;
  onComplete: (id: number) => void;
  onDelete: (id: number) => void;
  onContextMenu: (e: MouseEvent, task: Task) => void;
};

export default function TaskList({
  tasks,
  selectedTask,
  onSelect,
  onComplete,
  onDelete,
  onContextMenu,
}: TaskListProps) {
  return (
    <div className="grid gap-4 cursor-pointer">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isSelected={selectedTask?.id === task.id}
          onSelect={onSelect}
          onComplete={onComplete}
          onDelete={onDelete}
          onContextMenu={onContextMenu}
        />
      ))}
    </div>
  );
}
