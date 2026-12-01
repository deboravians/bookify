import { Types } from "mongoose";
import { AppError } from "../errors/app.error";
import { Loan, type ReaderType } from "../models/loan.model";
import { Student } from "../models/student.model";
import { Book } from "../models/book.model";
import { Teacher } from "../models/teacher.model";
import type { CreateLoanInput } from "../validators/loan.validator";

type LoanReader = {
  _id: Types.ObjectId;
  name: string;
  registration?: string;
  cpf?: string;
};

type LoanBook = {
  _id: Types.ObjectId;
  title: string;
  isbn: string;
  status: string;
};

export async function findOngoingLoans(search?: string) {
  const query = Loan.find({ status: "EM_ANDAMENTO" });
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"), "i");
    const [books, students, teachers] = await Promise.all([
      Book.find({ title: pattern }).select("_id").lean().exec(),
      Student.find({ name: pattern }).select("_id").lean().exec(),
      Teacher.find({ name: pattern }).select("_id").lean().exec(),
    ]);
    query.or([
      { book: { $in: books.map((book) => book._id) } },
      { readerType: "ALUNO", reader: { $in: students.map((student) => student._id) } },
      { readerType: "PROFESSOR", reader: { $in: teachers.map((teacher) => teacher._id) } },
    ]);
  }
  return query
    .sort({ loanDate: -1, _id: -1 })
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}

export async function findLoanById(id: string) {
  return Loan.findById(id)
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}

export async function extendLoanDueDate(id: string, dueDate: string) {
  return Loan.findOneAndUpdate(
    { _id: id, status: "EM_ANDAMENTO", dueDate: { $lt: dueDate } },
    { $set: { dueDate } },
    { new: true, runValidators: true },
  )
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}

export async function findLoanReader(readerType: ReaderType, id: string) {
  if (readerType === "ALUNO") {
    return Student.findById(id).select("_id status").lean().exec();
  }
  return Teacher.findById(id).select("_id status").lean().exec();
}

export async function insertLoan(data: CreateLoanInput & { dueDate: string }) {
  await Loan.init();
  const loan = new Loan(data);
  const book = await Book.findOneAndUpdate(
    { _id: data.book, status: "DISPONIVEL" },
    { $set: { status: "EMPRESTADO", currentLoan: loan._id } },
    { new: true, runValidators: true },
  ).lean().exec();
  if (!book) {
    throw new AppError(409, "O livro não está disponível para empréstimo.");
  }

  try {
    await loan.save();
    return loan;
  } catch (error: unknown) {
    // Confere o resultado de uma escrita cuja resposta possa ter falhado.
    const saved = await Loan.findById(loan._id).exec();
    if (saved) return saved;

    // Um registro legado pode ter ocupado o índice sem atualizar o livro.
    const ongoing = await Loan.findOne({ book: data.book, status: "EM_ANDAMENTO" }).select("_id").lean().exec();
    await Book.updateOne(
      { _id: data.book, status: "EMPRESTADO", currentLoan: loan._id },
      ongoing
        ? { $set: { currentLoan: ongoing._id } }
        : { $set: { status: "DISPONIVEL" }, $unset: { currentLoan: 1 } },
    ).exec();
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "Este livro já possui um empréstimo em andamento.");
    }
    throw error;
  }
}

export async function closeLoan(id: string, status: "DEVOLVIDO" | "EXTRAVIADO", date: string) {
  let loan = await Loan.findById(id).lean().exec();
  if (!loan) return null;

  if (loan.status === "EM_ANDAMENTO") {
    // Empréstimos anteriores a currentLoan recebem o vínculo ao serem encerrados.
    await Book.updateOne(
      { _id: loan.book, status: "EMPRESTADO", currentLoan: { $exists: false } },
      { $set: { currentLoan: loan._id } },
    ).exec();
    const ownsBook = await Book.exists({
      _id: loan.book, status: "EMPRESTADO", currentLoan: loan._id,
    }).exec();
    if (ownsBook) {
      const updated = await Loan.findOneAndUpdate(
        { _id: id, status: "EM_ANDAMENTO" },
        { $set: { status, ...(status === "DEVOLVIDO" ? { returnDate: date } : { lossDate: date }) } },
        { new: true, runValidators: true },
      ).lean().exec();
      loan = updated ?? await Loan.findById(id).lean().exec();
    } else {
      loan = await Loan.findById(id).lean().exec();
      if (loan?.status === "EM_ANDAMENTO") {
        throw new AppError(409, "O livro não está vinculado a este empréstimo. Recarregue a ficha e verifique o status do livro.");
      }
    }
  }

  if (!loan) return null;
  if (loan.status !== status) {
    throw new AppError(409, "Este empréstimo já foi encerrado com outro status.");
  }

  // A repetição conclui uma atualização interrompida sem alterar a data ou um novo empréstimo.
  await Book.updateOne(
    { _id: loan.book, status: "EMPRESTADO", currentLoan: loan._id },
    { $set: { status: status === "DEVOLVIDO" ? "DISPONIVEL" : "EXTRAVIADO" }, $unset: { currentLoan: 1 } },
    { runValidators: true },
  ).exec();
  return findLoanById(id);
}

export async function findClosedLoans(search?: string) {
  const query = Loan.find({ status: { $in: ["DEVOLVIDO", "EXTRAVIADO"] } });
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"), "i");
    const isbn = search.replace(/[\s-]/g, "").toUpperCase();
    const bookMatches: Array<{ title: RegExp } | { isbn: RegExp }> = [{ title: pattern }];
    if (/^[\dX]+$/.test(isbn)) {
      bookMatches.push({ isbn: new RegExp(isbn) });
    }
    const [books, students, teachers] = await Promise.all([
      Book.find({ $or: bookMatches }).select("_id").lean().exec(),
      Student.find({ name: pattern }).select("_id").lean().exec(),
      Teacher.find({ name: pattern }).select("_id").lean().exec(),
    ]);
    // A data é armazenada em ISO, mas a busca também aceita a apresentação brasileira.
    const dateSearch = search.replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, "$3-$2-$1");
    const datePattern = new RegExp(dateSearch.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&"));
    query.or([
      { book: { $in: books.map((book) => book._id) } },
      { readerType: "ALUNO", reader: { $in: students.map((student) => student._id) } },
      { readerType: "PROFESSOR", reader: { $in: teachers.map((teacher) => teacher._id) } },
      { status: "DEVOLVIDO", returnDate: datePattern },
      { status: "EXTRAVIADO", lossDate: datePattern },
    ]);
  }
  const loans = await query
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();

  // A listagem combina dois tipos de encerramento, cada um com sua própria data.
  return loans.sort((first, second) => {
    const firstDate = (first.status === "EXTRAVIADO" ? first.lossDate : first.returnDate) ?? "";
    const secondDate = (second.status === "EXTRAVIADO" ? second.lossDate : second.returnDate) ?? "";
    return secondDate.localeCompare(firstDate) || String(second._id).localeCompare(String(first._id));
  });
}

export async function findLoansByReader(readerType: ReaderType, reader: string) {
  return Loan.find({ readerType, reader })
    .sort({ loanDate: -1, _id: -1 })
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}

export async function findLoansByBook(book: string) {
  return Loan.find({ book })
    .sort({ loanDate: -1, _id: -1 })
    .populate<{ reader: LoanReader | null; book: LoanBook | null }>([
      { path: "reader", select: "_id name registration cpf" },
      { path: "book", select: "_id title isbn status" },
    ])
    .lean().exec();
}
