import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize } from './models/index.js';
import apiRoutes from './routes/api.js';
import { handlePaymentWebhook } from './controllers/webhookController.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

app.post(
  '/api/v1/webhooks/payment',
  express.raw({ type: 'application/json' }),
  handlePaymentWebhook
);


app.use(express.json());


const swaggerDocument = YAML.load(path.join(__dirname, '../openapi.yaml'));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.use('/api/v1', apiRoutes);


app.get('/', (req, res) => {
  res.json({
    success: true,
    message: "Bienvenue sur l'API de gestion de l'école de formation",
    documentation: `http://localhost:${PORT}/api/docs`,
  });
});


sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
      console.log(`📘 Documentation Swagger UI : http://localhost:${PORT}/api/docs`);
    });
  })
  .catch((err) => {
    console.error('❌ Impossible de démarrer la base de données :', err);
  });