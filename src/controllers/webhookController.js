import crypto from 'crypto';
import { Enrollment } from '../models/index.js';


export const handlePaymentWebhook = async (req, res) => {
  try {
    const signatureHeader = req.headers['x-webhook-signature'];
    const secret = process.env.WEBHOOK_SECRET || 'secret_examen_2027';

    
    if (!signatureHeader) {
      return res.status(401).json({
        success: false,
        message: 'Signature invalide',
      });
    }

   
    const rawBody = req.body;
    if (!Buffer.isBuffer(rawBody)) {
      return res.status(401).json({
        success: false,
        message: 'Signature invalide',
      });
    }

    
    const expectedSignature =
      'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    
    const sigBuffer = Buffer.from(signatureHeader, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Signature invalide',
      });
    }

   
    const payload = JSON.parse(rawBody.toString('utf8'));
    const { event, data } = payload;

    if (event === 'payment.succeeded') {
      const enrollmentId = data?.enrollment_id;
      const enrollment = await Enrollment.findByPk(enrollmentId);

    
      if (!enrollment) {
        return res.status(404).json({
          success: false,
          message: 'Inscription introuvable',
        });
      }

      
      await enrollment.update({
        payment_status: 'paid',
        status: 'active',
      });
    }

    return res.status(200).json({
      success: true,
      received: true,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Payload webhook invalide',
    });
  }
};
