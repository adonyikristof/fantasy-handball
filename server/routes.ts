import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcryptjs from "bcryptjs";
import { v4 as uuidv4 } from "uuid";

// Auth middleware
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Nincs jogosultság" });
  }
  const token = authHeader.split(" ")[1];
  const userId = storage.getUserIdByToken(token);
  if (!userId) {
    return res.status(401).json({ error: "Érvénytelen token" });
  }
  (req as any).userId = userId;
  next();
}

// Optional auth (doesn't fail, just sets userId if available)
function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const userId = storage.getUserIdByToken(token);
    if (userId) (req as any).userId = userId;
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ===== AUTH =====
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, displayName } = req.body;
      if (!email || !password || !displayName) {
        return res.status(400).json({ error: "Minden mező kitöltése kötelező" });
      }
      const existing = await storage.getUserByEmail(email);
      if (existing) {
        return res.status(400).json({ error: "Ez az email cím már regisztrálva van" });
      }
      const passwordHash = bcryptjs.hashSync(password, 10);
      const user = await storage.createUser(email, passwordHash, displayName);
      const token = uuidv4();
      storage.setToken(token, user.id);
      const { passwordHash: _, ...safeUser } = user;
      res.json({ user: safeUser, token });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: "Email és jelszó megadása kötelező" });
      }
      const user = await storage.getUserByEmail(email);
      if (!user || !bcryptjs.compareSync(password, user.passwordHash)) {
        return res.status(401).json({ error: "Hibás email vagy jelszó" });
      }
      const token = uuidv4();
      storage.setToken(token, user.id);
      const { passwordHash: _, ...safeUser } = user;
      res.json({ user: safeUser, token });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/auth/me", authMiddleware, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser((req as any).userId);
      if (!user) return res.status(404).json({ error: "Felhasználó nem található" });
      const { passwordHash: _, ...safeUser } = user;
      res.json(safeUser);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ===== COMPETITIONS =====
  app.get("/api/competitions", async (_req: Request, res: Response) => {
    const competitions = await storage.getCompetitions();
    res.json(competitions);
  });

  // ===== SEASONS =====
  app.get("/api/seasons/:id/gameweeks", async (req: Request, res: Response) => {
    const seasonId = parseInt(req.params.id);
    const gameweeks = await storage.getGameweeks(seasonId);
    res.json(gameweeks);
  });

  // ===== GAMEWEEKS =====
  app.get("/api/gameweeks/active", async (_req: Request, res: Response) => {
    const gw = await storage.getActiveGameweek();
    if (!gw) return res.status(404).json({ error: "Nincs aktív forduló" });
    res.json(gw);
  });

  // ===== CLUBS =====
  app.get("/api/clubs", async (req: Request, res: Response) => {
    const competitionId = req.query.competitionId ? parseInt(req.query.competitionId as string) : undefined;
    const clubs = await storage.getClubs(competitionId);
    res.json(clubs);
  });

  // ===== PLAYERS =====
  app.get("/api/players", async (req: Request, res: Response) => {
    const filters: any = {};
    if (req.query.position) filters.position = req.query.position as string;
    if (req.query.clubId) filters.clubId = parseInt(req.query.clubId as string);
    if (req.query.minPrice) filters.minPrice = parseFloat(req.query.minPrice as string);
    if (req.query.maxPrice) filters.maxPrice = parseFloat(req.query.maxPrice as string);
    if (req.query.search) filters.search = req.query.search as string;
    const players = await storage.getPlayers(filters);
    res.json(players);
  });

  app.get("/api/players/:id", async (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const player = await storage.getPlayer(id);
    if (!player) return res.status(404).json({ error: "Játékos nem található" });
    const stats = await storage.getPlayerStats(id);
    const club = await storage.getClub(player.clubId);
    res.json({ ...player, stats: stats.slice(0, 5), club });
  });

  // ===== FANTASY TEAM =====
  app.get("/api/fantasy/team", authMiddleware, async (req: Request, res: Response) => {
    const seasonId = req.query.seasonId ? parseInt(req.query.seasonId as string) : 1;
    const team = await storage.getFantasyTeam((req as any).userId, seasonId);
    if (!team) return res.json(null);
    const slots = await storage.getFantasyTeamSlots(team.id);
    // Enrich with player data
    const enrichedSlots = await Promise.all(slots.map(async (s) => {
      const player = await storage.getPlayer(s.playerId);
      const club = player ? await storage.getClub(player.clubId) : null;
      return { ...s, player, club };
    }));
    res.json({ ...team, slots: enrichedSlots });
  });

  app.post("/api/fantasy/team", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { name, seasonId } = req.body;
      if (!name || !seasonId) return res.status(400).json({ error: "Csapatnév és szezon megadása kötelező" });
      const existing = await storage.getFantasyTeam((req as any).userId, seasonId);
      if (existing) return res.status(400).json({ error: "Már van csapatod ebben a szezonban" });
      const team = await storage.createFantasyTeam((req as any).userId, seasonId, name);
      res.json(team);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/fantasy/team/:id/lineup", authMiddleware, async (req: Request, res: Response) => {
    try {
      const teamId = parseInt(req.params.id);
      const team = await storage.getFantasyTeamById(teamId);
      if (!team || team.userId !== (req as any).userId) {
        return res.status(403).json({ error: "Nincs jogosultság" });
      }
      const { slots } = req.body;
      if (!slots || !Array.isArray(slots)) {
        return res.status(400).json({ error: "Érvénytelen felállás" });
      }
      const result = await storage.updateFantasyTeamSlots(teamId, slots);
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // ===== LEAGUES =====
  app.get("/api/leagues", authMiddleware, async (req: Request, res: Response) => {
    const leagues = await storage.getPrivateLeagues((req as any).userId);
    // Enrich with member count
    const enriched = await Promise.all(leagues.map(async (l) => {
      const members = await storage.getLeagueMemberships(l.id);
      return { ...l, memberCount: members.length };
    }));
    res.json(enriched);
  });

  app.post("/api/leagues", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { name, seasonId } = req.body;
      if (!name) return res.status(400).json({ error: "Liga név megadása kötelező" });
      const league = await storage.createLeague(name, seasonId || 1, (req as any).userId);
      // Auto-join creator
      const team = await storage.getFantasyTeam((req as any).userId, seasonId || 1);
      if (team) {
        await storage.joinLeague(league.inviteCode, (req as any).userId, team.id);
      }
      res.json(league);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/leagues/join", authMiddleware, async (req: Request, res: Response) => {
    try {
      const { inviteCode } = req.body;
      if (!inviteCode) return res.status(400).json({ error: "Meghívókód megadása kötelező" });
      const team = await storage.getFantasyTeam((req as any).userId, 1);
      if (!team) return res.status(400).json({ error: "Először hozz létre csapatot" });
      const membership = await storage.joinLeague(inviteCode, (req as any).userId, team.id);
      if (!membership) return res.status(404).json({ error: "Érvénytelen meghívókód" });
      res.json(membership);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/leagues/:id/leaderboard", async (req: Request, res: Response) => {
    const leagueId = parseInt(req.params.id);
    const league = await storage.getLeagueById(leagueId);
    if (!league) return res.status(404).json({ error: "Liga nem található" });
    const leaderboard = await storage.getLeaderboard(league.seasonId, leagueId);
    res.json(leaderboard);
  });

  // ===== MATCHES =====
  app.get("/api/matches", async (req: Request, res: Response) => {
    const gameweekId = req.query.gameweekId ? parseInt(req.query.gameweekId as string) : 1;
    const matches = await storage.getMatches(gameweekId);
    // Enrich with club names
    const enriched = await Promise.all(matches.map(async (m) => {
      const homeClub = await storage.getClub(m.homeClubId);
      const awayClub = await storage.getClub(m.awayClubId);
      return { ...m, homeClub, awayClub };
    }));
    res.json(enriched);
  });

  // ===== LEADERBOARD =====
  app.get("/api/leaderboard", async (req: Request, res: Response) => {
    const seasonId = req.query.seasonId ? parseInt(req.query.seasonId as string) : 1;
    const leaderboard = await storage.getLeaderboard(seasonId);
    res.json(leaderboard);
  });

  // ===== USERS (admin) =====
  app.get("/api/users", authMiddleware, async (req: Request, res: Response) => {
    const user = await storage.getUser((req as any).userId);
    if (!user || user.role !== "ADMIN") return res.status(403).json({ error: "Admin jogosultság szükséges" });
    const users = await storage.getUsers();
    res.json(users.map(u => {
      const { passwordHash: _, ...safe } = u;
      return safe;
    }));
  });

  return httpServer;
}
