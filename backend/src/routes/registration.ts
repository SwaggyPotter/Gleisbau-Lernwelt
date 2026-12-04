import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { httpError } from '../middleware/error-handler';
import { createSession } from '../sessions';

const registrationSchema = z.object({
  email: z.string().email(),
  key: z.string().min(6),
  password: z.string().min(8, 'Passwort muss mindestens 8 Zeichen haben'),
  // optional fallback to stay backward compatible with older clients
  fullName: z.string().min(3).max(120).optional(),
  datenschutzVersion: z.string().max(20).optional(),
});

export const registrationRouter = Router();

registrationRouter.post('/', asyncHandler(async (req, res) => {
  const { email, key, password, datenschutzVersion } = registrationSchema.parse(req.body);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: keyRows } = await client.query(
      'SELECT key, year, full_name, uses, max_uses FROM registration_keys WHERE key = $1 FOR UPDATE',
      [key],
    );

    if (!keyRows.length) {
      throw httpError(404, 'Registration key not found');
    }

    const registrationKey = keyRows[0];
    if (registrationKey.uses >= registrationKey.max_uses) {
      throw httpError(409, 'Registration key has no remaining uses');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const { rows: userRows } = await client.query(
      `INSERT INTO users (full_name, email, password_hash, role, year, key_used, datenschutz_am, datenschutz_version)
       VALUES ($1, $2, $3, 'user', $4, $5, CASE WHEN $6::text IS NULL THEN NULL ELSE now() END, $6)
       RETURNING id, full_name, email, role, year, key_used, created_at`,
      [registrationKey.full_name, email, passwordHash, registrationKey.year, registrationKey.key, datenschutzVersion ?? null],
    );

    await client.query('UPDATE registration_keys SET uses = uses + 1 WHERE key = $1', [registrationKey.key]);
    await client.query('COMMIT');

    const created = userRows[0];
    const token = await createSession(created.id);
    res.status(201).json({
      user: { id: created.id, fullName: created.full_name, email: created.email, role: created.role, year: created.year },
      token,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    if ((err as { code?: string }).code === '23505') {
      throw httpError(409, 'User already exists');
    }
    throw err;
  } finally {
    client.release();
  }
}));
