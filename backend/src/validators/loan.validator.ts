import { AppError } from "../errors/app.error";
import { readerTypes, type ReaderType } from "../models/loan.model";

export interface CreateLoanInput {
  readerType: ReaderType;
  reader: string;
  book: string;
  loanDate: string;
}

export function todayInFortaleza(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

export function validateCreateLoan(input: unknown): CreateLoanInput {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new AppError(400, "Informe os dados do empréstimo.");
  }
  if (Object.keys(input).some((key) => !["readerType", "reader", "book", "loanDate"].includes(key))) {
    throw new AppError(400, "Envie apenas readerType, reader, book e loanDate.");
  }

  const { readerType, reader, book, loanDate } = input as Record<string, unknown>;
  const validReaderType = readerTypes.find((type) => type === readerType);
  if (!validReaderType) {
    throw new AppError(400, "O tipo de leitor deve ser ALUNO ou PROFESSOR.");
  }
  if (typeof reader !== "string" || !/^[a-fA-F0-9]{24}$/.test(reader)) {
    throw new AppError(400, "ID do leitor inválido.");
  }
  if (typeof book !== "string" || !/^[a-fA-F0-9]{24}$/.test(book)) {
    throw new AppError(400, "ID do livro inválido.");
  }
  if (typeof loanDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(loanDate)) {
    throw new AppError(400, "Informe a data de empréstimo no formato YYYY-MM-DD.");
  }
  const date = new Date(loanDate + "T00:00:00.000Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== loanDate) {
    throw new AppError(400, "Data de empréstimo inválida.");
  }
  if (loanDate > todayInFortaleza()) {
    throw new AppError(400, "A data de empréstimo não pode estar no futuro.");
  }
  return { readerType: validReaderType, reader, book, loanDate };
}

export function validateExtendLoan(input: unknown): string {
  if (typeof input !== "object" || input === null || Array.isArray(input) ||
      Object.keys(input).some((key) => key !== "dueDate")) {
    throw new AppError(400, "Envie apenas a nova data de devolução no campo dueDate.");
  }
  const { dueDate } = input as Record<string, unknown>;
  if (typeof dueDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    throw new AppError(400, "Informe a nova data de devolução no formato YYYY-MM-DD.");
  }
  const date = new Date(dueDate + "T00:00:00.000Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== dueDate) {
    throw new AppError(400, "Nova data de devolução inválida.");
  }
  return dueDate;
}

export function validateCloseLoan(input: unknown): void {
  if (input === undefined) return;
  if (typeof input !== "object" || input === null || Array.isArray(input) || Object.keys(input).length > 0) {
    throw new AppError(400, "Não envie campos no corpo da requisição. A data do registro é definida pelo sistema.");
  }
}
