import bcrypt from 'bcryptjs';
import { sequelize, User, Student, Instructor, Course, Enrollment } from '../models/index.js';

const seedDatabase = async () => {
  try {
   
    await sequelize.sync({ force: true });

   
    const hashedPassword = await bcrypt.hash('password123', 10);
    await User.create({
      name: 'Admin École',
      email: 'admin@ecole.mg',
      password: hashedPassword,
    });

    
    const instructors = await Instructor.bulkCreate([
      { name: 'Dr. Rakoto Jean', email: 'rakoto@ecole.mg', specialty: 'Architecture Web & API' },
      { name: 'Prof. Rasoa Marie', email: 'rasoa@ecole.mg', specialty: 'Intelligence Artificielle' },
      { name: 'M. Randria Paul', email: 'randria@ecole.mg', specialty: 'Cybersécurité & DevOps' },
    ]);

   
    const courses = await Course.bulkCreate([
      {
        title: 'Maîtriser les API REST avec Node.js',
        description: null,
        price: 120.0,
        duration_hours: 24,
        instructor_id: instructors[0].id,
      },
      {
        title: 'Introduction au Machine Learning',
        description: 'Apprenez les bases des algorithmes prédictifs en Python.',
        price: 180.0,
        duration_hours: 30,
        instructor_id: instructors[1].id,
      },
      {
        title: 'Sécurisation des Applications Web',
        description: null,
        price: 150.0,
        duration_hours: 20,
        instructor_id: instructors[2].id,
      },
      {
        title: 'Développement Full Stack Moderne',
        description: null,
        price: 200.0,
        duration_hours: 40,
        instructor_id: instructors[0].id,
      },
      {
        title: 'Intégration des LLM en Production',
        description: null,
        price: 165.0,
        duration_hours: 18,
        instructor_id: instructors[1].id,
      },
    ]);

    const students = await Student.bulkCreate([
      { name: 'Andry Rabe', email: 'andry@etudiant.mg', phone: '+261340000101', enrolled_at: new Date('2026-09-01') },
      { name: 'Fanja Nirina', email: 'fanja@etudiant.mg', phone: '+261340000102', enrolled_at: new Date('2026-09-05') },
      { name: 'Tiana Hery', email: 'tiana@etudiant.mg', phone: '+261340000103', enrolled_at: new Date('2026-09-10') },
      { name: 'Miora Lalaina', email: 'miora@etudiant.mg', phone: '+261340000104', enrolled_at: new Date('2026-09-12') },
    ]);

   
    await Enrollment.bulkCreate([
      { student_id: students[0].id, course_id: courses[0].id, status: 'active', payment_status: 'paid' },
      { student_id: students[0].id, course_id: courses[1].id, status: 'completed', payment_status: 'paid' },
      { student_id: students[1].id, course_id: courses[0].id, status: 'pending', payment_status: 'unpaid' },
      { student_id: students[1].id, course_id: courses[2].id, status: 'active', payment_status: 'paid' },
      { student_id: students[2].id, course_id: courses[3].id, status: 'pending', payment_status: 'unpaid' },
      { student_id: students[3].id, course_id: courses[4].id, status: 'active', payment_status: 'paid' },
    ]);

    console.log('✅ Base de données initialisée et peuplée avec succès !');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors du seeding :', error);
    process.exit(1);
  }
};

seedDatabase();