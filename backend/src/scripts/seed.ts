import "dotenv/config";
import mongoose, { Types } from "mongoose";
import { Student } from "../models/student.model";
import { Teacher } from "../models/teacher.model";
import { Classification } from "../models/classification.model";
import { Book } from "../models/book.model";
import { Loan } from "../models/loan.model";
import { todayInFortaleza } from "../validators/loan.validator";
import { addDays, buildDemoData, describeDemoData, seedId, validateDemoData, type DemoData } from "./seed-data";

function onlyMissing<T extends { _id: Types.ObjectId }>(documents: T[], existing: { _id: Types.ObjectId }[]): T[] {
  const ids = new Set(existing.map((item) => String(item._id)));
  return documents.filter((item) => !ids.has(String(item._id)));
}

async function checkUnique(
  label: string, values: string[], findConflict: (values: string[]) => Promise<unknown>,
): Promise<void> {
  if (values.length && await findConflict(values)) {
    throw new Error("Já existe um registro fora deste lote com " + label + " reservado para os dados fictícios. Nenhum registro foi inserido.");
  }
}

async function prepareInserts(data: DemoData): Promise<DemoData> {
  const [students, teachers, classifications, books, loans] = await Promise.all([
    Student.find({ _id: { $in: data.students.map((item) => item._id) } }).select("_id").lean().exec(),
    Teacher.find({ _id: { $in: data.teachers.map((item) => item._id) } }).select("_id").lean().exec(),
    Classification.find({ _id: { $in: data.classifications.map((item) => item._id) } }).select("_id").lean().exec(),
    Book.find({ _id: { $in: data.books.map((item) => item._id) } }).select("_id").lean().exec(),
    Loan.find({ _id: { $in: data.loans.map((item) => item._id) } }).select("_id").lean().exec(),
  ]);
  const missing: DemoData = {
    students: onlyMissing(data.students, students),
    teachers: onlyMissing(data.teachers, teachers),
    classifications: onlyMissing(data.classifications, classifications),
    books: onlyMissing(data.books, books),
    loans: onlyMissing(data.loans, loans),
  };
  // Todas as verificações de conflito acontecem antes de inserir dados.
  await checkUnique("matrícula", missing.students.map((item) => item.registration),
    (values) => Student.exists({ registration: { $in: values } }).exec());
  await checkUnique("CPF", missing.teachers.map((item) => item.cpf),
    (values) => Teacher.exists({ cpf: { $in: values } }).exec());
  await checkUnique("código de classificação", missing.classifications.map((item) => item.code),
    (values) => Classification.exists({ code: { $in: values } }).exec());
  await checkUnique("ISBN", missing.books.map((item) => item.isbn),
    (values) => Book.exists({ isbn: { $in: values } }).exec());

  // Permite retomar uma execução interrompida sem reabrir empréstimos encerrados pelo usuário.
  for (const loan of missing.loans.filter((item) => item.status === "EM_ANDAMENTO")) {
    const reader = loan.readerType === "ALUNO"
      ? await Student.findById(loan.reader).select("status").lean().exec()
      : await Teacher.findById(loan.reader).select("status").lean().exec();
    if (reader && reader.status !== "ATIVO") {
      throw new Error("Um leitor deste lote foi inativado e não pode receber o empréstimo fictício pendente. Nenhum registro foi inserido.");
    }
    const book = await Book.findById(loan.book).select("+currentLoan").lean().exec();
    if (book && (book.status !== "EMPRESTADO" || String(book.currentLoan) !== String(loan._id))) {
      throw new Error("Um livro deste lote já foi alterado e não pode receber o empréstimo fictício pendente. Nenhum registro foi inserido.");
    }
    if (await Loan.exists({ book: loan.book, status: "EM_ANDAMENTO", _id: { $ne: loan._id } }).exec()) {
      throw new Error("Um livro deste lote já possui outro empréstimo em andamento. Nenhum registro foi inserido.");
    }
  }
  return missing;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    console.log("npm run seed -- --dry-run       Valida e mostra os dados, sem conectar ao MongoDB.");
    console.log("npm run seed                   Insere somente os registros fictícios ainda ausentes.");
    console.log("npm run seed -- --date=YYYY-MM-DD  Define a data de referência para um lote novo.");
    return;
  }
  if (args.some((arg) => arg !== "--dry-run" && !arg.startsWith("--date=")) ||
      args.filter((arg) => arg.startsWith("--date=")).length > 1) {
    throw new Error("Argumentos inválidos. Consulte npm run seed -- --help.");
  }
  const dryRun = args.includes("--dry-run");
  const requestedDate = args.find((arg) => arg.startsWith("--date="))?.slice("--date=".length);
  let referenceDate = requestedDate ?? todayInFortaleza();
  let data = buildDemoData(referenceDate);
  await validateDemoData(data);
  if (dryRun) {
    console.log(JSON.stringify(describeDemoData(data, referenceDate), null, 2));
    console.log("Simulação concluída: validações aprovadas; nenhum acesso ao MongoDB e nenhum dado gravado.");
    return;
  }

  let connecting = true;
  try {
    await mongoose.connect(process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/bookify", { serverSelectionTimeoutMS: 5000 });
    connecting = false;
    await Promise.all([Student.init(), Teacher.init(), Classification.init(), Book.init(), Loan.init()]);
    const anchor = await Loan.findById(seedId("ongoing", 0)).select("loanDate").lean().exec();
    if (anchor) {
      const originalDate = addDays(anchor.loanDate, 35);
      if (requestedDate && requestedDate !== originalDate) {
        throw new Error("Este lote já possui outra data de referência. Execute sem --date para preservar os dados existentes.");
      }
      referenceDate = originalDate;
      data = buildDemoData(referenceDate);
      await validateDemoData(data);
    }
    console.log(JSON.stringify(describeDemoData(data, referenceDate), null, 2));
    const missing = await prepareInserts(data);
    // Livros já entram com status e reserva corretos; o vínculo identifica o empréstimo a inserir.
    await Classification.insertMany(missing.classifications, { ordered: true });
    await Student.insertMany(missing.students, { ordered: true });
    await Teacher.insertMany(missing.teachers, { ordered: true });
    await Book.insertMany(missing.books, { ordered: true });
    await Loan.insertMany(missing.loans, { ordered: true });
    console.log("Registros inseridos nesta execução:");
    console.table({
      alunos: missing.students.length,
      professores: missing.teachers.length,
      classificacoes: missing.classifications.length,
      livros: missing.books.length,
      emprestimos: missing.loans.filter((loan) => loan.status === "EM_ANDAMENTO").length,
      devolucoes: missing.loans.filter((loan) => loan.status === "DEVOLVIDO").length,
      extravios: missing.loans.filter((loan) => loan.status === "EXTRAVIADO").length,
    });
    console.log("População concluída. Registros existentes foram preservados.");
  } catch (error: unknown) {
    if (connecting) throw new Error("Não foi possível conectar ao MongoDB. Verifique MONGODB_URI e a disponibilidade do banco.");
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new Error("Conflito de chave única durante a população. Registros existentes foram preservados; execute novamente após conferir o conflito.");
    }
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

void main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Não foi possível gerar os dados fictícios.";
  console.error(message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, "[URI MongoDB]"));
  process.exitCode = 1;
});
