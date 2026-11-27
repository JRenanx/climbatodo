"use client";

import { useCallback, useEffect, useState } from "react";
import { PlusIcon } from "lucide-react";

import { SearchBar } from "@/components/SearchBar";
import { TaskForm } from "@/components/TaskForm";
import { TaskItem } from "@/components/TaskItem";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage, listTasks } from "@/lib/tasks-api";
import type { Task } from "@/lib/types";

/** Resultado da última busca. `key` identifica para qual busca ele vale. */
type LoadResult = { key: string; tasks: Task[] | null; error: string | null };

export function TaskList() {
  const [query, setQuery] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<LoadResult | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const requestKey = `${reloadCount}:${query}`;

  useEffect(() => {
    const key = `${reloadCount}:${query}`;
    const controller = new AbortController();

    listTasks(query, controller.signal)
      .then((tasks) => setResult({ key, tasks, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return; // busca substituída por outra mais nova
        setResult((previous) => ({ key, tasks: previous?.tasks ?? null, error: errorMessage(error) }));
      });

    // Cancela a requisição anterior se o usuário digitar de novo.
    return () => controller.abort();
  }, [query, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const handleSearch = useCallback((value: string) => setQuery(value), []);

  function openCreate() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function handleSaved() {
    setFormOpen(false);
    reload();
  }

  const loading = result?.key !== requestKey;
  const tasks = result?.tasks ?? null;
  const error = result?.key === requestKey ? result.error : null;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Minhas tarefas</h1>
        <Button onClick={openCreate}>
          <PlusIcon />
          Nova tarefa
        </Button>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading && tasks !== null} />

      {error ? (
        <div role="alert" className="rounded-lg border border-destructive/40 p-6 text-center">
          <p className="font-medium text-destructive">Não foi possível carregar as tarefas.</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" className="mt-4" onClick={reload}>
            Tentar novamente
          </Button>
        </div>
      ) : tasks === null ? (
        <div aria-label="Carregando tarefas" aria-busy className="space-y-3">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">Nenhuma tarefa encontrada</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {query ? "Tente pesquisar por outro termo." : "Clique em “Nova tarefa” para começar."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3" aria-busy={loading}>
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onEdit={openEdit} onChanged={reload} />
          ))}
        </ul>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTask ? "Editar tarefa" : "Nova tarefa"}</DialogTitle>
            <DialogDescription>Campos marcados com * são obrigatórios.</DialogDescription>
          </DialogHeader>
          <TaskForm
            key={editingTask?.id ?? "new"}
            task={editingTask}
            onSaved={handleSaved}
            onCancel={() => setFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
