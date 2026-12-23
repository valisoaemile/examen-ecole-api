import { Enrollment, Student, Course } from '../models/index.js';


export const createEnrollment = async (req, res) => {
  try {
    const { student_id, course_id, status, payment_status } = req.body;

    const student = await Student.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Étudiant introuvable' });
    }

    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Cours introuvable' });
    }

    
    const existingEnrollment = await Enrollment.findOne({
      where: { student_id, course_id },
    });

    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: 'Cet étudiant est déjà inscrit à ce cours.',
      });
    }

    const enrollment = await Enrollment.create({
      student_id,
      course_id,
      status: status || 'pending',
      payment_status: payment_status || 'unpaid',
    });

    return res.status(201).json({
      success: true,
      data: enrollment,
      message: 'Inscription enregistrée avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const completeEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findByPk(req.params.id);
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: 'Inscription introuvable',
      });
    }

    await enrollment.update({ status: 'completed' });

    return res.status(200).json({
      success: true,
      data: enrollment,
      message: "Statut de l'inscription passé à completed",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const getAllEnrollments = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = Math.max(1, parseInt(req.query.per_page, 10) || 15);
    const offset = (page - 1) * perPage;

    const where = {};
    if (req.query.status) {
      where.status = req.query.status;
    }
    if (req.query.payment_status) {
      where.payment_status = req.query.payment_status;
    }

    const { count, rows } = await Enrollment.findAndCountAll({
      where,
      include: [
        { model: Student, as: 'student', attributes: ['id', 'name', 'email'] },
        { model: Course, as: 'course', attributes: ['id', 'title', 'price'] },
      ],
      limit: perPage,
      offset,
      order: [['id', 'ASC']],
    });

    return res.status(200).json({
      success: true,
      data: rows,
      meta: {
        total: count,
        current_page: page,
        last_page: Math.ceil(count / perPage) || 1,
        per_page: perPage,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
