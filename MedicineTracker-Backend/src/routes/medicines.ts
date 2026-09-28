import { Router } from 'express';

import { medicines } from '../db.js';

const router = Router();

// Escape regex special characters so user input is matched literally.
function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /medicines/search?q=pra -> medicines whose lowercased name or synonyms contain "pra"
router.get('/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  if (!q) {
    res.status(400).json({ error: 'Query parameter "q" is required' });
    return;
  }

  const regex = escapeRegex(q);
  const results = await medicines()
    .find({
      $expr: {
        $or: [
          { $regexMatch: { input: { $toLower: '$name' }, regex } },
          { $regexMatch: { input: { $toLower: '$synonyms' }, regex } },
        ],
      },
    })
    .limit(20)
    .toArray();

  res.json(results);
});

export default router;
