import { Router } from 'express';

import { findInteractions, listInteractions } from '../neo4j.js';

const router = Router();

// Interactions between drug and drugs, plus any foods or supplements that interact with drug.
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

// Each interacting pair within drugs once, plus any foods or supplements.
router.post('/list', async (req, res) => {
  const { drugs } = req.body ?? {};
  if (!Array.isArray(drugs) || !drugs.every((d) => typeof d === 'string')) {
    res.status(400).json({ error: '"drugs" must be an array of strings' });
    return;
  }

  res.json(await listInteractions(drugs));
});

export default router;
