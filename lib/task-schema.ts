import { z } from "zod";
import { isValidIsoDate } from "./date";

// Schema único, usado pelo formulário (zodResolver) e pela API (safeParse).
// Se uma regra mudar aqui, muda nos dois lugares ao mesmo tempo.

export const TITLE_MAX = 120;
export const TASK_STATUSES = ["pendente", "concluida"] as const;

export const taskSchema = z.object({
  title: z
    .string({ error: "Informe o título" })
    .trim()
    .min(1, { error: "Informe o título" })
    .max(TITLE_MAX, { error: `O título deve ter no máximo ${TITLE_MAX} caracteres` }),

  description: z.string({ error: "Descrição inválida" }).trim().optional(),

  due_date: z
    .string({ error: "Informe a data prevista" })
    .min(1, { error: "Informe a data prevista" })
    .refine(isValidIsoDate, { error: "Data inválida" }),

  status: z.enum(TASK_STATUSES, { error: "Status inválido" }).default("pendente"),
});

/** O que o formulário manipula (status pode faltar). */
export type TaskFormInput = z.input<typeof taskSchema>;
/** O que sai validado (trim aplicado, status preenchido). */
export type TaskInput = z.output<typeof taskSchema>;
