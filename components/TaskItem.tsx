"use client";

import { useState } from "react";
import { CalendarIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDateBR, isOverdue } from "@/lib/date";
import { deleteTask, errorMessage, toTaskInput, updateTask } from "@/lib/tasks-api";
import type { Task } from "@/lib/types";
import { cn } from "@/lib/utils";

type TaskItemProps = {
  task: Task;
  onEdit: (task: Task) => void;
  onChanged: () => void;
};

export function TaskItem({ task, onEdit, onChanged }: TaskItemProps) {
  const [toggling, setToggling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const done = task.status === "concluida";
  const overdue = isOverdue(task.due_date, task.status);

  async function toggleStatus(checked: boolean) {
    setToggling(true);
    try {
      await updateTask(task.id, { ...toTaskInput(task), status: checked ? "concluida" : "pendente" });
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteTask(task.id);
      toast.success("Tarefa excluída");
      setConfirmOpen(false);
      onChanged();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li
      className={cn(
        "flex items-start gap-3 rounded-lg border bg-card p-4",
        overdue && "border-destructive/40",
      )}
    >
      <Checkbox
        checked={done}
        onCheckedChange={(checked) => toggleStatus(checked)}
        disabled={toggling}
        aria-label={done ? "Marcar como pendente" : "Marcar como concluída"}
        className="mt-1"
      />

      <div className="min-w-0 flex-1 space-y-1.5">
        <p className={cn("font-medium break-words", done && "text-muted-foreground line-through")}>
          {task.title}
        </p>

        {task.description && (
          <p className="text-sm whitespace-pre-line break-words text-muted-foreground">
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span
            className={cn(
              "inline-flex items-center gap-1 text-muted-foreground",
              overdue && "font-medium text-destructive",
            )}
          >
            <CalendarIcon className="size-3.5" aria-hidden />
            <span className="sr-only">Data prevista:</span>
            {formatDateBR(task.due_date)}
          </span>
          <Badge variant={done ? "default" : "secondary"}>{done ? "Concluída" : "Pendente"}</Badge>
          {overdue && <Badge variant="destructive">Atrasada</Badge>}
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onEdit(task)}
          aria-label="Editar tarefa"
          className="hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400"
        >
          <PencilIcon />
        </Button>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Excluir tarefa"
                className="hover:bg-destructive/10 hover:text-destructive aria-expanded:bg-destructive/10 aria-expanded:text-destructive"
              />
            }
          >
            <Trash2Icon />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
              <AlertDialogDescription>
                A tarefa &ldquo;{task.title}&rdquo; será excluída permanentemente. Esta ação não pode
                ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
                className="hover:bg-destructive hover:text-white"
              >
                {deleting ? "Excluindo..." : "Excluir"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  );
}
