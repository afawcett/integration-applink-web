import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import cors from 'cors';
import { init as initAppLink } from '@heroku/applink';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables (useful for production start without --env-file).
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const port = Number.parseInt(process.env.PORT ?? '5175', 10);
const sdk = initAppLink();

const connectionName = (process.env.CONNECTION_MARKETING ?? '').trim();

if (!connectionName) {
  // eslint-disable-next-line no-console
  console.warn('No CONNECTION_MARKETING specified. API requests will fail until a Heroku AppLink authorization is configured.');
}

app.use(cors());
app.use(express.json());

app.get('/api/campaigns', async (_req, res) => {
  if (!connectionName) {
    return res.status(500).json({
      error: 'No Heroku AppLink connection configured. Set CONNECTION_MARKETING in the environment.'
    });
  }

  try {
    const org = await sdk.addons.applink.getAuthorization(connectionName);

    const query = `
      SELECT Id, Name, Status, Type, StartDate, EndDate, Description
      FROM Campaign
      ORDER BY StartDate DESC
    `;

    const result = await org.dataApi.query(query);

    const campaigns = result.records.map((record) => {
      const fields = record.fields;
      return {
        id: fields.Id,
        name: fields.Name,
        status: fields.Status,
        type: fields.Type,
        startDate: fields.StartDate,
        endDate: fields.EndDate,
        description: fields.Description
      };
    });

    return res.json({ campaigns });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[AppLink] Failed to fetch Campaign data', error);
    return res.status(502).json({
      error: 'Failed to fetch campaigns from Salesforce.',
      details: error.message ?? 'Unknown error'
    });
  }
});

const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Influencer portal web server listening on http://localhost:${port}`);
});

