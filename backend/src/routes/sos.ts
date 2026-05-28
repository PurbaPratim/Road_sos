import { Router, Request, Response } from 'express';
import { SOSEvent } from '../models/SOSEvent';

const router = Router();

// POST /api/sos — log a SOS event
router.post('/', async (req: Request, res: Response) => {
  const { userId, coordinates, address, contactsNotified, countryCode } = req.body;

  if (!userId || !coordinates) {
    return res.status(400).json({ error: 'userId and coordinates required' });
  }

  try {
    const event = await SOSEvent.create({
      userId,
      coordinates: { lat: coordinates.latitude, lon: coordinates.longitude },
      address: address || '',
      contactsNotified: contactsNotified || [],
      countryCode: countryCode || 'IN',
      status: 'active',
    });
    return res.status(201).json({ id: event._id, status: 'active' });
  } catch (e) {
    return res.status(500).json({ error: (e as Error).message });
  }
});

// PATCH /api/sos/:id — update status
router.patch('/:id', async (req: Request, res: Response) => {
  const { status } = req.body;
  if (!['active', 'resolved', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    await SOSEvent.findByIdAndUpdate(req.params.id, { status });
    return res.json({ ok: true });
  } catch (e) {
    return res.status(500).json({ error: (e as Error).message });
  }
});

// GET /api/sos/history/:userId
router.get('/history/:userId', async (req: Request, res: Response) => {
  try {
    const events = await SOSEvent.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(20);
    return res.json({ events });
  } catch (e) {
    return res.status(500).json({ error: (e as Error).message });
  }
});

export default router;
