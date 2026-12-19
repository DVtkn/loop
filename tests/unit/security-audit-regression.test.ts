import { describe, it, expect, vi, beforeEach, afterAll, beforeAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import type { Server } from 'http';
import jwt from 'jsonwebtoken';

const mockUsers: Record<string, any> = {};
const mockChatMessages: any[] = [];

vi.mock('../../src/server/db/client.ts', () => ({
  db: undefined,
  isSqlConfigured: () => false,
  getConnectionString: () => null,
  createPool: () => null,
  getDb: () => undefined,
}));

vi.mock('../../src/server/services/storageService.ts', async () => {
  return {
    findUserByLogin: vi.fn(async (login: string) => {
      const clean = String(login || '').toLowerCase().trim().replace(/^@/, '');
      return mockUsers[clean] || null;
    }),
    readEmergencyFile: vi.fn(() => ({
      users: mockUsers,
      pairRequests: [],
      coupleData: {},
      chatMessages: mockChatMessages,
      coupleEvents: [],
      photos: [],
    })),
    writeEmergencyFile: vi.fn(),
  };
});

vi.mock('../../src/server/services/pushService.ts', () => ({
  getVapidPublicKey: () => '',
  savePushSubscription: vi.fn(async () => {}),
  sendPushToUser: vi.fn(async () => 0),
}));

import { isUserAuthorizedForCouple, isUserInCouple } from '../../src/server/shared/middleware/requirePairOwnership.ts';
import { config } from '../../src/server/core/config.ts';
import { app } from '../../src/server/app.ts';

function signToken(login: string, id = `u_${login}`) {
  return jwt.sign({ id, login }, config.jwtSecret, { expiresIn: '1h' });
}

describe('Security Audit Regression Suite', () => {
  let server: Server;
  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  beforeEach(() => {
    Object.keys(mockUsers).forEach((k) => delete mockUsers[k]);
    mockChatMessages.length = 0;
    mockUsers.alice = { id: 'u_alice', login: 'alice', name: 'Алиса', partnerLogin: 'bob' };
    mockUsers.bob = { id: 'u_bob', login: 'bob', name: 'Боб', partnerLogin: 'alice' };
    mockUsers.eve = { id: 'u_eve', login: 'eve', name: 'Ева', partnerLogin: null };
  });

  describe('DB-backed Pair Ownership Authorization', () => {
    it('allows own keys, AI key, and active paired partner keys', async () => {
      expect(await isUserAuthorizedForCouple('alice', 'alice')).toBe(true);
      expect(await isUserAuthorizedForCouple('ai_alice', 'alice')).toBe(true);
      expect(await isUserAuthorizedForCouple('alice_bob', 'alice')).toBe(true);
      expect(await isUserAuthorizedForCouple('bob_alice', 'alice')).toBe(true);
      expect(await isUserAuthorizedForCouple('ALICE_BOB', 'alice')).toBe(true);
    });

    it('blocks forged coupleId with non-partner even though string match would pass', async () => {
      expect(isUserInCouple('alice_eve', 'eve')).toBe(true);
      expect(await isUserAuthorizedForCouple('alice_eve', 'eve')).toBe(false);
      expect(await isUserAuthorizedForCouple('eve_alice', 'eve')).toBe(false);
    });

    it('blocks ex-partner coupleId immediately after unpairing', async () => {
      mockUsers.alice.partnerLogin = null;
      expect(await isUserAuthorizedForCouple('alice_bob', 'alice')).toBe(false);
    });
  });

  describe('Realtime Touch Anti-Spoofing & IDOR Protection', () => {
    it('blocks spoofed senderLogin on POST /api/couple/touch with 403', async () => {
      const eveToken = signToken('eve');
      const res = await fetch(`${baseUrl}/api/couple/touch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${eveToken}`,
        },
        body: JSON.stringify({
          senderLogin: 'bob',
          targetLogin: 'alice',
          actionType: 'hug',
        }),
      });
      expect(res.status).toBe(403);
    });

    it('blocks sending touch to a non-partner targetLogin with 403', async () => {
      const eveToken = signToken('eve');
      const res = await fetch(`${baseUrl}/api/couple/touch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${eveToken}`,
        },
        body: JSON.stringify({
          senderLogin: 'eve',
          targetLogin: 'alice',
          actionType: 'hug',
        }),
      });
      expect(res.status).toBe(403);
    });

    it('allows authenticated user to send touch to their real paired partner', async () => {
      const aliceToken = signToken('alice');
      const res = await fetch(`${baseUrl}/api/couple/touch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${aliceToken}`,
        },
        body: JSON.stringify({
          senderLogin: 'alice',
          targetLogin: 'bob',
          actionType: 'hug',
        }),
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.status).toBe('dispatched');
    });
  });

  describe('Chat IDOR Protection', () => {
    it('blocks unpaired user from reading or posting to forged coupleId alice_eve', async () => {
      const eveToken = signToken('eve');

      const getRes = await fetch(`${baseUrl}/api/chat/messages/alice_eve`, {
        headers: { Authorization: `Bearer ${eveToken}` },
      });
      expect(getRes.status).toBe(403);

      const postRes = await fetch(`${baseUrl}/api/chat/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${eveToken}`,
        },
        body: JSON.stringify({
          coupleId: 'alice_eve',
          senderLogin: 'eve',
          content: 'Попытка проникновения',
        }),
      });
      expect(postRes.status).toBe(403);
    });
  });

  describe('Hardened Error Logger, API 404, and Ephemeral Secret', () => {
    it('handles POST /api/log-error without creating client-errors.log on disk', async () => {
      const logPath = path.join(process.cwd(), 'client-errors.log');
      if (fs.existsSync(logPath)) {
        fs.unlinkSync(logPath);
      }
      const res = await fetch(`${baseUrl}/api/log-error`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'error',
          message: 'A'.repeat(2000),
          stack: 'S'.repeat(5000),
        }),
      });
      expect(res.status).toBe(200);
      expect(fs.existsSync(logPath)).toBe(false);
    });

    it('returns JSON 404 for unknown /api/* routes', async () => {
      const res = await fetch(`${baseUrl}/api/does-not-exist-route`);
      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.code).toBe('NOT_FOUND');
    });

    it('never uses hardcoded legacy fallback JWT secret', () => {
      expect(config.jwtSecret).toBeTruthy();
      expect(config.jwtSecret).not.toBe('loop_secret_fallback_12345');
    });
  });
});
