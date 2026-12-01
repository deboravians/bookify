import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { Types, type InferSchemaType } from "mongoose";
import { Student } from "../models/student.model";
import { Teacher } from "../models/teacher.model";
import { Classification } from "../models/classification.model";
import { Book } from "../models/book.model";
import { Loan } from "../models/loan.model";
import { validateCreateStudent } from "../validators/student.validator";
import { validateCreateTeacher } from "../validators/teacher.validator";
import { validateCreateClassification } from "../validators/classification.validator";
import { validateBook } from "../validators/book.validator";
import { todayInFortaleza, validateCreateLoan } from "../validators/loan.validator";

type WithId<T> = T & { _id: Types.ObjectId };

export type DemoData = {
  students: WithId<InferSchemaType<typeof Student.schema>>[];
  teachers: WithId<InferSchemaType<typeof Teacher.schema>>[];
  classifications: WithId<InferSchemaType<typeof Classification.schema>>[];
  books: WithId<InferSchemaType<typeof Book.schema>>[];
  loans: WithId<InferSchemaType<typeof Loan.schema>>[];
};

export function seedId(entity: string, index: number): Types.ObjectId {
  const hex = createHash("sha256").update("bookify:demo:v1:" + entity + ":" + index).digest("hex").slice(0, 24);
  return new Types.ObjectId(hex);
}

export function addDays(date: string, days: number): string {
  const result = new Date(date + "T00:00:00.000Z");
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function validateReferenceDate(date: string): void {
  assert(/^\d{4}-\d{2}-\d{2}$/.test(date), "A data de referência deve usar YYYY-MM-DD.");
  const parsed = new Date(date + "T00:00:00.000Z");
  assert(Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date, "Data de referência inválida.");
  assert(date <= todayInFortaleza(), "A data de referência não pode estar no futuro.");
}

function cpf(index: number): string {
  let digits = "910" + String(index + 1).padStart(6, "0");
  for (const weight of [10, 11]) {
    const sum = [...digits].reduce((total, digit, position) => total + Number(digit) * (weight - position), 0);
    const rest = sum % 11;
    digits += rest < 2 ? "0" : String(11 - rest);
  }
  return digits;
}

function isbn(index: number): string {
  if (index < 10) {
    const body = "85970000" + index;
    const sum = [...body].reduce((total, digit, position) => total + Number(digit) * (10 - position), 0);
    const check = (11 - sum % 11) % 11;
    return body + (check === 10 ? "X" : String(check));
  }
  const body = "978659" + String(index + 1).padStart(6, "0");
  const sum = [...body].reduce((total, digit, position) => total + Number(digit) * (position % 2 === 0 ? 1 : 3), 0);
  return body + String((10 - sum % 10) % 10);
}

const places = [
  { city: "Fortaleza", neighborhood: "Centro", ddd: "85" },
  { city: "Sobral", neighborhood: "Junco", ddd: "88" },
  { city: "Recife", neighborhood: "Boa Vista", ddd: "81" },
  { city: "Salvador", neighborhood: "Brotas", ddd: "71" },
  { city: "São Paulo", neighborhood: "Vila Mariana", ddd: "11" },
  { city: "Belo Horizonte", neighborhood: "Floresta", ddd: "31" },
];

function contact(index: number) {
  const place = places[index % places.length];
  const local = String((index % 4 === 0 ? 32000000 : 70000000) + index * 17);
  const phone = "(" + place.ddd + ") " + (index % 4 === 0 ? "" : "9") + local.slice(0, 4) + "-" + local.slice(4);
  const complement = index % 3 === 0 ? {} : { complement: index % 3 === 1 ? "" : "Apartamento " + (100 + index) };
  return {
    phone,
    address: {
      city: place.city,
      neighborhood: place.neighborhood,
      street: ["Rua das Histórias", "Avenida do Saber", "Travessa das Letras"][index % 3],
      number: index % 7 === 0 ? "s/n" : String(10 + index) + (index % 5 === 0 ? "A" : ""),
      ...complement,
    },
  };
}

const studentNames = [
  "Ana Luísa Monteiro", "Bruno César Farias", "Camila Vitória Nunes", "Daniel Henrique Lopes",
  "Elisa Martins Rocha", "Felipe André Vasconcelos", "Gabriela Sofia Mendes", "Heitor Augusto Reis",
  "Ícaro Vinícius Almeida", "Júlia Beatriz Campos", "Kaio Gabriel Siqueira", "Lara Cristina Barros",
  "Miguel Antônio Freitas", "Natália Fernanda Castro", "Otávio Lucas Moura", "Paula Cecília Ramos",
  "Rafael Davi Teixeira", "Sabrina Helena Duarte", "Tiago João Azevedo", "Valentina Rosa Lima",
  "William Eduardo Pires", "Yasmin Carolina Dias", "Zeca Artur Ribeiro", "Alice Manuela Borges",
  "Bento Joaquim Sales", "Clara Isabel Macedo", "Diego Matias Tavares", "Estela Marília Paiva",
  "Fábio Leandro Assunção", "Giovana Letícia Moreira",
];

const teacherNames = [
  "Adriana Helena Fontes", "Bernardo Paulo Viana", "Cecília Teresa Bastos", "Douglas Renato Peixoto",
  "Érica Simone Falcão", "Fernando Raul Coelho", "Graciela Lúcia Porto", "Hugo Sérgio Amaral",
  "Isadora Mônica Braga", "Jorge Álvaro Santana", "Karina Denise Carvalho", "Leonardo Túlio Gama",
  "Márcia Regina Queiroz", "Nelson Roberto Abreu", "Olívia Cristina Belém", "Pedro Gustavo Aguiar",
  "Quitéria Elisa Machado", "Ricardo Antônio Dantas", "Silvana Joana Neves", "Tomás Eduardo Nóbrega",
  "Úrsula Renata Melo", "Vicente José Matos", "Wanda Patrícia Soares", "Xavier Carlos Holanda",
  "Yara Juliana Pinheiro", "Zilda Raquel Cardoso", "André Luiz Miranda", "Bianca Estefânia Leal",
  "Caetano Augusto França", "Débora Lígia Camargo",
];

const classificationTitles = [
  "Romance", "Contos", "Crônicas", "Poesia", "Ficção Científica", "Fantasia", "Mistério", "Biografia",
  "História", "Geografia", "Matemática", "Física", "Química", "Biologia", "Filosofia", "Sociologia",
  "Artes", "Informática", "Literatura Infantil", "Educação",
];

const titles = [
  "O Mapa das Marés", "Cartas para uma Cidade Invisível", "A Última Estação do Sol", "Versos da Janela Azul",
  "Órbita de Papel", "O Jardim dos Dragões de Vidro", "O Relógio da Casa Amarela", "Memórias de um Inventor de Chuvas",
  "Caminhos da Nossa História", "Territórios e Horizontes", "Números Além da Lousa", "A Física dos Pequenos Gestos",
  "Elementos do Cotidiano", "Vida Entre Folhas", "Perguntas para Depois da Aula", "Gente, Redes e Comunidades",
  "Cores do Vento", "Algoritmos para Amanhã", "A Menina e o Farol de Estrelas", "Ensinar com os Olhos Abertos",
  "O Silêncio das Jabuticabeiras", "Histórias do Último Bonde", "Café às Cinco da Tarde", "Poemas para Dias de Chuva",
  "Além do Último Satélite", "A Biblioteca das Montanhas", "Quem Levou o Guarda-Chuva?", "Uma Vida Entre Pontes",
  "Retratos de uma Praça Antiga", "Viagens pelo Sertão das Águas",
];

export function buildDemoData(referenceDate: string): DemoData {
  validateReferenceDate(referenceDate);
  const students: DemoData["students"] = studentNames.map((name, index) => ({
    _id: seedId("student", index), registration: "DEMO-ALU-" + String(index + 1).padStart(3, "0"),
    name, ...contact(index), status: index < 24 ? "ATIVO" : "INATIVO",
  }));
  const teachers: DemoData["teachers"] = teacherNames.map((name, index) => ({
    _id: seedId("teacher", index), cpf: cpf(index), name, ...contact(index + 30),
    status: index < 24 ? "ATIVO" : "INATIVO",
  }));
  const classifications: DemoData["classifications"] = classificationTitles.map((title, index) => ({
    _id: seedId("classification", index), code: "DEMO-" + String(index + 1).padStart(3, "0"), title,
  }));
  const years = [1978, 1984, 1996, 2001, 2005, 2010, 2014, 2020, 2024, Number(referenceDate.slice(0, 4))];
  const books: DemoData["books"] = titles.map((title, index) => ({
    _id: seedId("book", index), isbn: isbn(index), title, author: teacherNames[(index + 7) % teacherNames.length],
    publicationYear: years[index % years.length], classification: classifications[index % classifications.length]._id,
    status: index < 20 ? "EMPRESTADO" : index < 24 ? "DISPONIVEL" : index < 27 ? "INATIVO" : "EXTRAVIADO",
    ...(index < 20 ? { currentLoan: seedId("ongoing", index) } : {}),
  }));
  const loans: DemoData["loans"] = [];
  for (let index = 0; index < 20; index++) {
    const readerType = index % 2 === 0 ? "ALUNO" : "PROFESSOR";
    const reader = (readerType === "ALUNO" ? students : teachers)[Math.floor(index / 2)];
    const loanDate = addDays(referenceDate, index < 8 ? -(35 + index) : index < 16 ? -(7 + index % 4) : -21);
    loans.push({
      _id: seedId("ongoing", index), readerType, reader: reader._id, book: books[index]._id,
      loanDate, dueDate: index < 16 ? addDays(loanDate, 14) : addDays(referenceDate, 7 + index % 4),
      status: "EM_ANDAMENTO",
    });
  }
  for (let index = 0; index < 20; index++) {
    const readerType = index % 2 === 0 ? "ALUNO" : "PROFESSOR";
    const readerIndex = index < 12 ? 24 + Math.floor(index / 2) : 10 + Math.floor((index - 12) / 2);
    const reader = (readerType === "ALUNO" ? students : teachers)[readerIndex];
    const loanDate = addDays(referenceDate, -(120 + index * 2));
    const dueDate = addDays(loanDate, index % 4 === 0 ? 28 : 14);
    loans.push({
      _id: seedId("returned", index), readerType, reader: reader._id, book: books[index < 10 ? index : index + 10]._id,
      loanDate, dueDate, status: "DEVOLVIDO", returnDate: addDays(dueDate, index % 3 === 0 ? 3 : index % 3 === 1 ? -4 : 0),
    });
  }
  for (let index = 0; index < 3; index++) {
    const readerType = index % 2 === 0 ? "ALUNO" : "PROFESSOR";
    const reader = (readerType === "ALUNO" ? students : teachers)[27 + index];
    const loanDate = addDays(referenceDate, -(50 + index * 3));
    loans.push({
      _id: seedId("lost", index), readerType, reader: reader._id, book: books[27 + index]._id,
      loanDate, dueDate: addDays(loanDate, 14), status: "EXTRAVIADO", lossDate: addDays(loanDate, index === 0 ? 7 : 18),
    });
  }
  return { students, teachers, classifications, books, loans };
}

export async function validateDemoData(data: DemoData): Promise<void> {
  assert.equal(data.students.length, 30);
  assert.equal(data.teachers.length, 30);
  assert.equal(data.classifications.length, 20);
  assert.equal(data.books.length, 30);
  assert.equal(data.loans.length, 43);
  const unique = (values: string[], label: string) => assert.equal(new Set(values).size, values.length, label + " duplicado.");
  unique(data.students.map((item) => item.registration), "Matrícula");
  unique(data.teachers.map((item) => item.cpf), "CPF");
  unique(data.classifications.map((item) => item.code), "Código de classificação");
  unique(data.books.map((item) => item.isbn), "ISBN");
  unique(Object.values(data).flat().map((item) => String(item._id)), "ID");
  data.students.forEach(({ registration, name, phone, address }) => validateCreateStudent({ registration, name, phone, address }));
  data.teachers.forEach(({ cpf, name, phone, address }) => validateCreateTeacher({ cpf, name, phone, address }));
  data.classifications.forEach(({ code, title }) => validateCreateClassification({ code, title }));
  data.books.forEach(({ isbn, title, author, publicationYear, classification }) =>
    validateBook({ isbn, title, author, publicationYear, classification: String(classification) }));
  const readers = new Map([...data.students, ...data.teachers].map((item) => [String(item._id), item]));
  const classifications = new Set(data.classifications.map((item) => String(item._id)));
  const books = new Map(data.books.map((item) => [String(item._id), item]));
  const today = todayInFortaleza();
  for (const loan of data.loans) {
    validateCreateLoan({ readerType: loan.readerType, reader: String(loan.reader), book: String(loan.book), loanDate: loan.loanDate });
    const reader = readers.get(String(loan.reader));
    assert(reader && books.has(String(loan.book)), "Referência de empréstimo inválida.");
    const expectedReaders = loan.readerType === "ALUNO" ? data.students : data.teachers;
    assert(expectedReaders.some((item) => item._id.equals(loan.reader)), "Tipo de leitor incompatível.");
    assert(loan.dueDate >= loan.loanDate, "Prazo anterior ao empréstimo.");
    if (loan.status === "EM_ANDAMENTO") {
      assert.equal(reader.status, "ATIVO", "Empréstimo em andamento de leitor inativo.");
      assert(!loan.returnDate && !loan.lossDate, "Empréstimo em andamento com encerramento.");
    } else if (loan.status === "DEVOLVIDO") {
      assert(loan.returnDate && loan.returnDate >= loan.loanDate && loan.returnDate <= today && !loan.lossDate, "Data de devolução inválida.");
    } else {
      assert(loan.lossDate && loan.lossDate >= loan.loanDate && loan.lossDate <= today && !loan.returnDate, "Data de extravio inválida.");
    }
  }
  for (const book of data.books) {
    assert(classifications.has(String(book.classification)), "Classificação do livro inexistente.");
    const ongoing = data.loans.filter((loan) => loan.book.equals(book._id) && loan.status === "EM_ANDAMENTO");
    if (book.status === "EMPRESTADO") {
      assert.equal(ongoing.length, 1, "Livro emprestado sem empréstimo único.");
      assert(book.currentLoan?.equals(ongoing[0]._id), "Vínculo currentLoan inválido.");
    } else {
      assert.equal(ongoing.length, 0, "Livro indisponível com empréstimo em andamento.");
      assert(!book.currentLoan, "Reserva indevida em livro sem empréstimo.");
    }
    const history = data.loans.filter((loan) => loan.book.equals(book._id))
      .sort((first, second) => first.loanDate.localeCompare(second.loanDate));
    for (let index = 1; index < history.length; index++) {
      const previous = history[index - 1];
      const closedAt = previous.returnDate ?? previous.lossDate;
      assert(closedAt && closedAt <= history[index].loanDate, "Empréstimos sobrepostos para o mesmo livro.");
    }
  }
  await Promise.all([
    ...data.students.map((item) => new Student(item).validate()),
    ...data.teachers.map((item) => new Teacher(item).validate()),
    ...data.classifications.map((item) => new Classification(item).validate()),
    ...data.books.map((item) => new Book(item).validate()),
    ...data.loans.map((item) => new Loan(item).validate()),
  ]);
}

export function describeDemoData(data: DemoData, referenceDate: string) {
  return {
    referenceDate,
    students: { total: data.students.length, active: 24, inactive: 6 },
    teachers: { total: data.teachers.length, active: 24, inactive: 6 },
    classifications: data.classifications.length,
    books: { total: data.books.length, borrowed: 20, available: 4, inactive: 3, lost: 3 },
    loans: {
      ongoing: data.loans.filter((loan) => loan.status === "EM_ANDAMENTO").length,
      overdue: data.loans.filter((loan) => loan.status === "EM_ANDAMENTO" && loan.dueDate < referenceDate).length,
      extended: data.loans.filter((loan) => loan.dueDate > addDays(loan.loanDate, 14)).length,
      returned: data.loans.filter((loan) => loan.status === "DEVOLVIDO").length,
      lost: data.loans.filter((loan) => loan.status === "EXTRAVIADO").length,
    },
  };
}
