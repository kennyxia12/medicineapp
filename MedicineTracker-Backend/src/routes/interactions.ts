import { Router } from 'express';

import { findInteractions } from '../neo4j.js';

const router = Router();

// POST /interactions/check  { "drug": "Warfarin", "drugs": ["Ibuprofen", "Aspirin"] }
// -> every INTERACTS_WITH edge between `drug` and any drug in `drugs`
router.post('/check', async (req, res) => {
  const { drug, drugs } = req.body ?? {};
  if (typeof drug !== 'string' || !drug.trim()) {
    res.status(400).json({ error: '"drug" must be a non-empty string' });
    return;
  }
  if (!Array.isArray(drugs) || !drugs.every((d) => typeof d === 'string')) {
    res.status(400).json({ error: '"drugs" must be an array of strings' });
    return;
  }

  res.json(await findInteractions(drug, drugs));
});

export default router;
