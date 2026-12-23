import OpenAI from 'openai';
import { Course, Instructor } from '../models/index.js';


const getOpenAIClient = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL,
  });
};


const buildPrompts = (course) => {
  const specialty = course.instructor ? course.instructor.specialty : 'Informatique générale';
  const systemPrompt =
    'Tu es un expert en marketing de formation. Tu rédiges des descriptions courtes et percutantes pour des pages de cours en ligne. Réponds uniquement en français. Maximum 4 phrases.';
  const userPrompt = `Génère une description marketing pour ce cours :\nTitre : ${course.title}\nDurée : ${course.duration_hours} heures\nFormateur spécialisé en : ${specialty}`;

  return { systemPrompt, userPrompt };
};


export const generateCourseDescription = async (req, res) => {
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

  
    if (course.description && course.description.trim() !== '') {
      return res.status(200).json({
        success: true,
        data: {
          course_id: course.id,
          description: course.description,
          cached: true,
        },
        message: 'Description déjà existante récupérée depuis la base de données',
      });
    }

    
    const openai = getOpenAIClient();
    const { systemPrompt, userPrompt } = buildPrompts(course);

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gemini-3.5-flash-lite',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
    });

    const generatedDescription = completion.choices[0]?.message?.content?.trim();

    if (!generatedDescription) {
      return res.status(503).json({
        success: false,
        message: "Le fournisseur d'IA n'a renvoyé aucune description.",
      });
    }

    
    await course.update({ description: generatedDescription });

    return res.status(200).json({
      success: true,
      data: {
        course_id: course.id,
        description: generatedDescription,
        cached: false,
      },
      message: 'Description marketing générée et enregistrée avec succès',
    });
  } catch (error) {
    
    return res.status(503).json({
      success: false,
      message: `Service IA indisponible : ${error.message}`,
    });
  }
};


export const getCourseDescription = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Cours introuvable',
      });
    }

    if (!course.description || course.description.trim() === '') {
      return res.status(404).json({
        success: false,
        message: 'Aucune description générée pour ce cours.',
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        course_id: course.id,
        title: course.title,
        description: course.description,
      },
      message: 'Description du cours récupérée',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


export const streamCourseDescription = async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [{ model: Instructor, as: 'instructor' }],
    });

    if (!course) {
      return res.status(404).json({ success: false, message: 'Cours introuvable' });
    }

    
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const openai = getOpenAIClient();
    const { systemPrompt, userPrompt } = buildPrompts(course);

    const stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gemini-3.5-flash-lite',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      stream: true,
    });

    let fullText = '';

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullText += content;
        res.write(`data: ${JSON.stringify({ chunk: content })}\n\n`);
      }
    }

    
    await course.update({ description: fullText.trim() });
    res.write(`data: ${JSON.stringify({ done: true, full_description: fullText.trim() })}\n\n`);
    res.end();
  } catch (error) {
    res.write(`data: ${JSON.stringify({ error: `Service IA indisponible : ${error.message}` })}\n\n`);
    res.end();
  }
};