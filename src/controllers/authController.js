import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects.',
      });
    }

    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants incorrects.',
      });
    }

   
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        token_type: 'Bearer',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      message: 'Connexion réussie',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Erreur interne lors de la connexion.',
    });
  }
};