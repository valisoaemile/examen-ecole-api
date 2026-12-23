import { Course, Instructor, Enrollment } from '../models/index.js';


export const getAllCourses = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const perPage = Math.max(1, parseInt(req.query.per_page, 10) || 15);
    const offset = (page - 1) * perPage;

    const where = {};
    if (req.query.instructor_id) {
      where.instructor_id = req.query.instructor_id;
    }

    
    const allowedSortFields = ['id', 'title', 'price', 'duration_hours', 'created_at'];
    const sortField = allowedSortFields.includes(req.query.sort) ? req.query.sort : 'id';
    const sortDirection = req.query.direction?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const { count, rows } = await Course.findAndCountAll({
      where,
      include: [{ model: Instructor, as: 'instructor', attributes: ['id', 'name', 'specialty'] }],
      limit: perPage,
      offset,
      order: [[sortField, sortDirection]],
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


export const createCourse = async (req, res) => {
  try {
    const { title, description, price, duration_hours, instructor_id } = req.body;

    const instructor = await Instructor.findByPk(instructor_id);
    if (!instructor) {
      return res.status(422).json({
        success: false,
        message: 'Validation échouée',
        errors: { instructor_id: ["Le formateur spécifié n'existe pas."] },
      });
    }

    const course = await Course.create({
      title,
      description: description || null,
      price,
      duration_hours,
      instructor_id,
    });

    return res.status(201).json({
      success: true,
      data: course,
      message: 'Cours créé avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [{ model: Instructor, as: 'instructor' }],
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Cours introuvable',
      });
    }

    const enrollmentsCount = await Enrollment.count({ where: { course_id: course.id } });

    return res.status(200).json({
      success: true,
      data: {
        ...course.toJSON(),
        enrollments_count: enrollmentsCount,
      },
      message: 'Détails du cours',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Cours introuvable',
      });
    }

    const { title, description, price, duration_hours, instructor_id } = req.body;

    if (instructor_id) {
      const instructor = await Instructor.findByPk(instructor_id);
      if (!instructor) {
        return res.status(422).json({
          success: false,
          message: 'Validation échouée',
          errors: { instructor_id: ["Le formateur spécifié n'existe pas."] },
        });
      }
    }

    await course.update({
      title: title ?? course.title,
      description: description !== undefined ? description : course.description,
      price: price ?? course.price,
      duration_hours: duration_hours ?? course.duration_hours,
      instructor_id: instructor_id ?? course.instructor_id,
    });

    return res.status(200).json({
      success: true,
      data: course,
      message: 'Cours mis à jour avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Cours introuvable',
      });
    }

    
    const activeEnrollments = await Enrollment.count({
      where: { course_id: course.id, status: 'active' },
    });

    if (activeEnrollments > 0) {
      return res.status(409).json({
        success: false,
        message: `Impossible de supprimer ce cours : ${activeEnrollments} inscription(s) active(s) y sont encore rattachée(s).`,
      });
    }

    await Enrollment.destroy({ where: { course_id: course.id } });
    await course.destroy();

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};