import { Router } from "express";
import { createStudent, getStudentById, getStudents, getStudentLoans, patchStudentStatus, putStudent } from "../controllers/student.controller";

export const studentRoutes = Router();

studentRoutes.post("/", createStudent);
studentRoutes.get("/", getStudents);
studentRoutes.get("/:id", getStudentById);
studentRoutes.patch("/:id/status", patchStudentStatus);
studentRoutes.put("/:id", putStudent);
studentRoutes.get("/:id/loans", getStudentLoans);
