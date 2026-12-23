import { Op } from 'sequelize';
import { Student, Enrollment, Course } from '../models/index.js';


export const getAllStudents = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = Math.max(1, parseInt(req.query.per_page, 10) || 15);
    const offset = (page - 1) * perPage;

    const where = {};
    if (req.query.name) {
      where.name = { [Op.like]: `%${req.query.name}%` };
    }

    const { count, rows } = await Student.findAndCountAll({
      where,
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


export const createStudent = async (req, res) => {
  try {
    const { name, email, phone, enrolled_at } = req.body;

    
    const existing = await Student.findOne({ where: { email } });
    if (existing) {
      return res.status(422).json({
        success: false,
        message: 'Validation échouée',
        errors: { email: ["L'email est déjà utilisé."] },
      });
    }

    const student = await Student.create({
      name,
      email,
      phone: phone || null,
      enrolled_at: enrolled_at || new Date(),
    });

    return res.status(201).json({
      success: true,
      data: student,
      message: 'Étudiant créé avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id, {
      include: [
        {
          model: Enrollment,
          as: 'enrollments',
          include: [{ model: Course, as: 'course', attributes: ['id', 'title', 'price'] }],
        },
      ],
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Étudiant introuvable',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
      message: "Détails de l'étudiant",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Étudiant introuvable',
      });
    }

    const { name, email, phone, enrolled_at } = req.body;

    if (email && email !== student.email) {
      const emailTaken = await Student.findOne({ where: { email } });
      if (emailTaken) {
        return res.status(422).json({
          success: false,
          message: 'Validation échouée',
          errors: { email: ["L'email est déjà utilisé."] },
        });
      }
    }

    await student.update({
      name: name ?? student.name,
      email: email ?? student.email,
      phone: phone ?? student.phone,
      enrolled_at: enrolled_at ?? student.enrolled_at,
    });

    return res.status(200).json({
      success: true,
      data: student,
      message: 'Étudiant mis à jour avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByPk(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Étudiant introuvable',
      });
    }

    await Enrollment.destroy({ where: { student_id: student.id } });
    await student.destroy();

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};