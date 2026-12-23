import express from 'express';
import { body } from 'express-validator';
import { authenticateJWT } from '../middlewares/auth.js';
import { handleValidationErrors } from '../middlewares/validate.js';
import { login } from '../controllers/authController.js';
import {
  getAllStudents,
  createStudent,
  getStudentById,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController.js';
import {
  getAllInstructors,
  createInstructor,
} from '../controllers/instructorController.js';
import {
  getAllCourses,
  createCourse,
  getCourseById,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController.js';
import {
  createEnrollment,
  completeEnrollment,
  getAllEnrollments,
} from '../controllers/enrollmentController.js';
import {
  generateCourseDescription,
  getCourseDescription,
  streamCourseDescription,
} from '../controllers/aiController.js';

const router = express.Router();


router.post(
  '/auth/login',
  [
    body('email').isEmail().withMessage('Un email valide est requis.'),
    body('password').notEmpty().withMessage('Le mot de passe est requis.'),
    handleValidationErrors,
  ],
  login
);


router.get('/students', authenticateJWT, getAllStudents);

router.post(
  '/students',
  authenticateJWT,
  [
    body('name').trim().notEmpty().withMessage('Le nom est obligatoire.'),
    body('email').isEmail().withMessage('Un email valide est obligatoire.'),
    body('phone').optional().isString().withMessage('Le téléphone doit être une chaîne.'),
    handleValidationErrors,
  ],
  createStudent
);

router.get('/students/:id', authenticateJWT, getStudentById);

router.put(
  '/students/:id',
  authenticateJWT,
  [
    body('name').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
    body('email').optional().isEmail().withMessage('Un email valide est requis.'),
    handleValidationErrors,
  ],
  updateStudent
);

router.delete('/students/:id', authenticateJWT, deleteStudent);


router.get('/instructors', getAllInstructors);

router.post(
  '/instructors',
  authenticateJWT,
  [
    body('name').trim().notEmpty().withMessage('Le nom du formateur est obligatoire.'),
    body('email').isEmail().withMessage('Un email valide est obligatoire.'),
    body('specialty').trim().notEmpty().withMessage('La spécialité est obligatoire.'),
    handleValidationErrors,
  ],
  createInstructor
);

router.get('/courses', getAllCourses);

router.post(
  '/courses',
  authenticateJWT,
  [
    body('title').trim().notEmpty().withMessage('Le titre du cours est obligatoire.'),
    body('price').isFloat({ min: 0 }).withMessage('Le prix doit être un nombre positif.'),
    body('duration_hours')
      .isInt({ min: 1 })
      .withMessage('La durée en heures doit être un entier positif.'),
    body('instructor_id')
      .isInt({ min: 1 })
      .withMessage("L'identifiant du formateur est obligatoire."),
    handleValidationErrors,
  ],
  createCourse
);

router.get('/courses/:id', getCourseById);

router.put(
  '/courses/:id',
  authenticateJWT,
  [
    body('title').optional().trim().notEmpty().withMessage('Le titre ne peut pas être vide.'),
    body('price').optional().isFloat({ min: 0 }).withMessage('Le prix doit être positif.'),
    body('duration_hours')
      .optional()
      .isInt({ min: 1 })
      .withMessage('La durée doit être un entier positif.'),
    handleValidationErrors,
  ],
  updateCourse
);

router.delete('/courses/:id', authenticateJWT, deleteCourse);


router.post('/courses/:id/generate-description', authenticateJWT, generateCourseDescription);
router.get('/courses/:id/description', getCourseDescription);
router.get('/courses/:id/description/stream', streamCourseDescription);

router.post(
  '/enrollments',
  authenticateJWT,
  [
    body('student_id').isInt({ min: 1 }).withMessage("L'identifiant étudiant est requis."),
    body('course_id').isInt({ min: 1 }).withMessage("L'identifiant du cours est requis."),
    body('status')
      .optional()
      .isIn(['pending', 'active', 'completed'])
      .withMessage('Statut invalide (pending, active, completed).'),
    body('payment_status')
      .optional()
      .isIn(['unpaid', 'paid'])
      .withMessage('Statut de paiement invalide (unpaid, paid).'),
    handleValidationErrors,
  ],
  createEnrollment
);

router.patch('/enrollments/:id/complete', authenticateJWT, completeEnrollment);
router.get('/enrollments', authenticateJWT, getAllEnrollments);

export default router;