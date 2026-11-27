// As datas previstas trafegam como texto "AAAA-MM-DD" (coluna `date` do Postgres).
// Trabalhar com a string, e não com objetos Date, evita o bug de fuso horário
// em que "2026-12-01" vira 30/11 ao ser convertido para o horário local.

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** true se o texto é uma data real no formato AAAA-MM-DD (rejeita 2025-02-30). */
export function isValidIsoDate(value: string): boolean {
  const match = ISO_DATE.exec(value);
  if (!match) return false;

  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  // Se o dia não existe, o Date "transborda" para o mês seguinte.
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** "2026-12-01" -> "01/12/2026" */
export function formatDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
}

/** Date (do calendário) -> "AAAA-MM-DD" usando o dia local escolhido. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** "AAAA-MM-DD" -> Date à meia-noite local (para o calendário). */
export function fromIsoDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** Tarefa atrasada: ainda pendente e com data prevista anterior a hoje. */
export function isOverdue(dueDate: string, status: string): boolean {
  return status === "pendente" && dueDate < toIsoDate(new Date());
}
