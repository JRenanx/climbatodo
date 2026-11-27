"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ptBR } from "react-day-picker/locale";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { formatDateBR, fromIsoDate, isValidIsoDate, toIsoDate } from "@/lib/date";
import { taskSchema, type TaskFormInput, type TaskInput } from "@/lib/task-schema";
import { ApiRequestError, createTask, errorMessage, updateTask } from "@/lib/tasks-api";
import type { Task } from "@/lib/types";

type TaskFormProps = {
  /** Tarefa a editar; sem ela, o formulário cria uma nova. */
  task?: Task | null;
  onSaved: () => void;
  onCancel: () => void;
};

export function TaskForm({ task, onSaved, onCancel }: TaskFormProps) {
  const [calendarOpen, setCalendarOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isValid, isSubmitting },
  } = useForm<TaskFormInput, unknown, TaskInput>({
    resolver: zodResolver(taskSchema), // mesmo schema usado na API
    mode: "onChange",
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      due_date: task?.due_date ?? "",
      status: task?.status ?? "pendente",
    },
  });

  async function onSubmit(values: TaskInput) {
    try {
      if (task) {
        await updateTask(task.id, values);
        toast.success("Tarefa atualizada");
      } else {
        await createTask(values);
        toast.success("Tarefa criada");
      }
      onSaved();
    } catch (error) {
      // Se a API recusar algum campo, mostra o erro embaixo dele.
      if (error instanceof ApiRequestError && error.fieldErrors) {
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if (messages?.[0] && field in taskSchema.shape) {
            setError(field as keyof TaskFormInput, { message: messages[0] });
          }
        }
      }
      toast.error(errorMessage(error));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="title">Título *</Label>
        <Input
          id="title"
          placeholder="Ex.: Pagar a conta de luz"
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "title-error" : undefined}
          {...register("title")}
        />
        <FieldError id="title-error" message={errors.title?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          placeholder="Detalhes opcionais"
          rows={3}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="due_date">Data prevista *</Label>
        <Controller
          control={control}
          name="due_date"
          render={({ field }) => {
            const hasDate = isValidIsoDate(field.value);
            return (
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id="due_date"
                      type="button"
                      variant="outline"
                      aria-invalid={!!errors.due_date}
                      aria-describedby={errors.due_date ? "due-date-error" : undefined}
                      className="w-full justify-start font-normal"
                    />
                  }
                >
                  <CalendarIcon />
                  {hasDate ? (
                    formatDateBR(field.value)
                  ) : (
                    <span className="text-muted-foreground">Selecione uma data</span>
                  )}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    locale={ptBR}
                    selected={hasDate ? fromIsoDate(field.value) : undefined}
                    defaultMonth={hasDate ? fromIsoDate(field.value) : undefined}
                    onSelect={(date) => {
                      field.onChange(date ? toIsoDate(date) : "");
                      field.onBlur();
                      setCalendarOpen(false);
                    }}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
            );
          }}
        />
        <FieldError id="due-date-error" message={errors.due_date?.message} />
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {message}
    </p>
  );
}
