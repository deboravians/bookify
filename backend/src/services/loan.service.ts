import { AppError } from "../errors/app.error";
import type { ReaderType } from "../models/loan.model";
import { findBookById } from "../repositories/book.repository";
import { closeLoan, extendLoanDueDate, findOngoingLoans, findLoanById, findLoanReader, findLoansByBook, findLoansByReader, findClosedLoans, insertLoan } from "../repositories/loan.repository";
import { todayInFortaleza, validateCloseLoan, validateCreateLoan, validateExtendLoan } from "../validators/loan.validator";

export async function listLoans(search?: unknown) {
  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "O parâmetro search deve ser uma string.");
  }
  return findOngoingLoans(search?.trim());
}

export async function getLoan(id: string) {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new AppError(400, "ID do empréstimo inválido.");
  }
  const loan = await findLoanById(id);
  if (!loan) {
    throw new AppError(404, "Empréstimo não encontrado.");
  }
  return loan;
}

export async function extendLoan(id: string, input: unknown) {
  const dueDate = validateExtendLoan(input);
  const loan = await getLoan(id);
  if (loan.status !== "EM_ANDAMENTO") {
    throw new AppError(409, "Somente empréstimos em andamento podem ter o prazo estendido.");
  }
  if (dueDate <= loan.dueDate) {
    throw new AppError(400, "Informe uma data posterior ao prazo atual.");
  }
  const updated = await extendLoanDueDate(id, dueDate);
  if (!updated) {
    const current = await getLoan(id);
    if (current.status !== "EM_ANDAMENTO") {
      throw new AppError(409, "Este empréstimo já foi encerrado.");
    }
    throw new AppError(409, "O prazo foi alterado por outra operação. Recarregue a ficha e informe uma data posterior ao prazo atual.");
  }
  return updated;
}

export async function registerLoan(input: unknown) {
  const data = validateCreateLoan(input);
  const reader = await findLoanReader(data.readerType, data.reader);
  if (!reader) {
    throw new AppError(404, data.readerType === "ALUNO" ? "Aluno não encontrado." : "Professor não encontrado.");
  }
  if (reader.status !== "ATIVO") {
    throw new AppError(409, "O leitor deve estar ativo para registrar um empréstimo.");
  }

  const book = await findBookById(data.book);
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  if (book.status !== "DISPONIVEL") {
    throw new AppError(409, "O livro não está disponível para empréstimo.");
  }

  // Mantém o prazo inicial de 14 dias já utilizado pelo formulário.
  const due = new Date(data.loanDate + "T00:00:00.000Z");
  due.setUTCDate(due.getUTCDate() + 14);
  return insertLoan({ ...data, dueDate: due.toISOString().slice(0, 10) });
}

async function finishLoan(id: string, input: unknown, status: "DEVOLVIDO" | "EXTRAVIADO") {
  validateCloseLoan(input);
  const loan = await getLoan(id);
  if (loan.status !== "EM_ANDAMENTO" && loan.status !== status) {
    throw new AppError(409, "Este empréstimo já foi encerrado com outro status.");
  }
  const updated = await closeLoan(id, status, todayInFortaleza());
  if (!updated) {
    throw new AppError(404, "Empréstimo não encontrado.");
  }
  return updated;
}

export async function registerReturn(id: string, input: unknown) {
  return finishLoan(id, input, "DEVOLVIDO");
}

export async function registerLoss(id: string, input: unknown) {
  return finishLoan(id, input, "EXTRAVIADO");
}

export async function listReturns(search?: unknown) {
  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "O parâmetro search deve ser uma string.");
  }
  return findClosedLoans(search?.trim());
}

export async function listReaderLoans(readerType: ReaderType, id: string) {
  const label = readerType === "ALUNO" ? "aluno" : "professor";
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new AppError(400, `ID do ${label} inválido.`);
  }
  const reader = await findLoanReader(readerType, id);
  if (!reader) {
    throw new AppError(404, readerType === "ALUNO" ? "Aluno não encontrado." : "Professor não encontrado.");
  }
  return findLoansByReader(readerType, id);
}

export async function listBookLoans(id: string) {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    throw new AppError(400, "ID do livro inválido.");
  }
  const book = await findBookById(id);
  if (!book) {
    throw new AppError(404, "Livro não encontrado.");
  }
  return findLoansByBook(id);
}
