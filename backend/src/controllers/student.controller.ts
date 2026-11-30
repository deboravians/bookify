import type { RequestHandler } from "express";
import { listReaderLoans } from "../services/loan.service";
import { changeStudentStatus, editStudent, getStudent, listStudents, registerStudent } from "../services/student.service";

export const putStudent: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    const student = await editStudent(req.params.id, req.body);
    res.status(200).json({ student });
  } catch (error: unknown) {
    next(error);
  }
};

export const patchStudentStatus: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    const student = await changeStudentStatus(req.params.id, req.body);
    res.status(200).json({ student });
  } catch (error: unknown) {
    next(error);
  }
};

export const getStudents: RequestHandler = async (req, res, next) => {
  try {
    const students = await listStudents(req.query.search);
    res.status(200).json(students);
  } catch (error: unknown) {
    next(error);
  }
};

export const getStudentById: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    const student = await getStudent(req.params.id);
    res.status(200).json({ student });
  } catch (error: unknown) {
    next(error);
  }
};

export const createStudent: RequestHandler = async (req, res, next) => {
  try {
    const student = await registerStudent(req.body);
    res.status(201).json({ message: "Aluno cadastrado com sucesso.", student });
  } catch (error: unknown) {
    next(error);
  }
};

export const getStudentLoans: RequestHandler<{ id: string }> = async (req, res, next) => {
  try {
    res.status(200).json(await listReaderLoans("ALUNO", req.params.id));
  } catch (error: unknown) {
    next(error);
  }
};
