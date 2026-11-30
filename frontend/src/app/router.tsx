import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout/AppLayout'
import { ProtectedRoute } from '@/features/auth/components/ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { BooksListPage } from '@/features/books/pages/BooksListPage'
import { CreateBookPage } from '@/features/books/pages/CreateBookPage'
import { BookProfilePage } from '@/features/books/pages/BookProfilePage'
import { EditBookPage } from '@/features/books/pages/EditBookPage'
import { ClassificationsListPage } from '@/features/classifications/pages/ClassificationsListPage'
import { CreateClassificationPage } from '@/features/classifications/pages/CreateClassificationPage'
import { EditClassificationPage } from '@/features/classifications/pages/EditClassificationPage'
import { CreateStudentPage } from '@/features/students/pages/CreateStudentPage'
import { EditStudentPage } from '@/features/students/pages/EditStudentPage'
import { StudentProfilePage } from '@/features/students/pages/StudentProfilePage'
import { StudentsListPage } from '@/features/students/pages/StudentsListPage'
import { TeachersListPage } from '@/features/teachers/pages/TeachersListPage'
import { TeacherProfilePage } from '@/features/teachers/pages/TeacherProfilePage'
import { CreateTeacherPage } from '@/features/teachers/pages/CreateTeacherPage'
import { EditTeacherPage } from '@/features/teachers/pages/EditTeacherPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'

import { LoansListPage } from '@/features/loans/LoansListPage'
import { ReturnsHistoryPage } from '@/features/loans/ReturnsHistoryPage'
import { ReturnDetailsPage } from '@/features/loans/ReturnDetailsPage'
import { CreateLoanPage } from '@/features/loans/CreateLoanPage'
import { LoanDetailsPage } from '@/features/loans/LoanDetailsPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/inicio', element: <HomePage /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/professores', element: <TeachersListPage /> },
          { path: '/professores/novo', element: <CreateTeacherPage /> },
          { path: '/professores/:id', element: <TeacherProfilePage /> },
          { path: '/professores/:id/editar', element: <EditTeacherPage /> },
          { path: '/alunos', element: <StudentsListPage /> },
          { path: '/alunos/novo', element: <CreateStudentPage /> },
          { path: '/alunos/:id', element: <StudentProfilePage /> },
          { path: '/alunos/:id/editar', element: <EditStudentPage /> },
          { path: '/livros', element: <BooksListPage /> },
          { path: '/livros/novo', element: <CreateBookPage /> },
          { path: '/livros/:id', element: <BookProfilePage /> },
          { path: '/livros/:id/editar', element: <EditBookPage /> },
          { path: '/emprestimos', element: <LoansListPage /> },
          { path: '/emprestimos/novo', element: <CreateLoanPage /> },
          { path: '/emprestimos/:id', element: <LoanDetailsPage /> },
          { path: '/devolucoes', element: <ReturnsHistoryPage /> },
          { path: '/devolucoes/:id', element: <ReturnDetailsPage /> },
          { path: '/classificacoes', element: <ClassificationsListPage /> },
          { path: '/classificacoes/nova', element: <CreateClassificationPage /> },
          { path: '/classificacoes/:id/editar', element: <EditClassificationPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
