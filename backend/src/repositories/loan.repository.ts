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

export async function findAllLoans(search?: string) {
  const query = Loan.find();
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
    { $set: { status: "EMPRESTADO" } },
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
    const ongoing = await Loan.exists({ book: data.book, status: "EM_ANDAMENTO" }).exec();
    if (!ongoing) {
      await Book.updateOne(
        { _id: data.book, status: "EMPRESTADO" },
        { $set: { status: "DISPONIVEL" } },
      ).exec();
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "Este livro já possui um empréstimo em andamento.");
    }
    throw error;
  }
}
