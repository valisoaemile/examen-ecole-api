import { Instructor } from '../models/index.js';


export const getAllInstructors = async (req, res) => {
  try {
    const instructors = await Instructor.findAll({ order: [['id', 'ASC']] });
    return res.status(200).json({
      success: true,
      data: instructors,
      message: 'Liste des formateurs',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const createInstructor = async (req, res) => {
  try {
    const { name, email, specialty } = req.body;

    const existing = await Instructor.findOne({ where: { email } });
    if (existing) {
      return res.status(422).json({
        success: false,
        message: 'Validation échouée',
        errors: { email: ["L'email est déjà utilisé."] },
      });
    }

    const instructor = await Instructor.create({ name, email, specialty });
    return res.status(201).json({
      success: true,
      data: instructor,
      message: 'Formateur créé avec succès',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};