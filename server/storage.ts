import {
  type User, type Competition, type Season, type Gameweek,
  type Club, type Player, type FantasyTeam, type FantasyPlayerSlot,
  type League, type LeagueMembership, type Match, type PlayerStats,
  type GameweekPoints
} from "@shared/schema";
import { randomUUID } from "crypto";
import bcryptjs from "bcryptjs";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(email: string, passwordHash: string, displayName: string): Promise<User>;
  getUsers(): Promise<User[]>;

  // Competitions
  getCompetitions(): Promise<Competition[]>;

  // Seasons
  getSeasons(competitionId?: number): Promise<Season[]>;
  getSeason(id: number): Promise<Season | undefined>;

  // Gameweeks
  getGameweeks(seasonId: number): Promise<Gameweek[]>;
  getActiveGameweek(): Promise<Gameweek | undefined>;

  // Clubs
  getClubs(competitionId?: number): Promise<Club[]>;
  getClub(id: number): Promise<Club | undefined>;

  // Players
  getPlayers(filters?: { position?: string; clubId?: number; minPrice?: number; maxPrice?: number; search?: string }): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;

  // Fantasy Teams
  getFantasyTeam(userId: number, seasonId: number): Promise<FantasyTeam | undefined>;
  getFantasyTeamById(id: number): Promise<FantasyTeam | undefined>;
  createFantasyTeam(userId: number, seasonId: number, name: string): Promise<FantasyTeam>;
  getFantasyTeamSlots(fantasyTeamId: number): Promise<FantasyPlayerSlot[]>;
  updateFantasyTeamSlots(fantasyTeamId: number, slots: Array<{ playerId: number; role: string; isCaptain: boolean; isViceCaptain: boolean }>): Promise<FantasyPlayerSlot[]>;
  getAllFantasyTeams(seasonId: number): Promise<FantasyTeam[]>;

  // Leagues
  getPrivateLeagues(userId: number): Promise<League[]>;
  createLeague(name: string, seasonId: number, creatorId: number): Promise<League>;
  joinLeague(inviteCode: string, userId: number, fantasyTeamId: number): Promise<LeagueMembership | null>;
  getLeagueById(id: number): Promise<League | undefined>;
  getLeagueMemberships(leagueId: number): Promise<LeagueMembership[]>;

  // Matches
  getMatches(gameweekId: number): Promise<Match[]>;

  // Player Stats
  getPlayerStats(playerId: number, matchId?: number): Promise<PlayerStats[]>;

  // Leaderboard
  getLeaderboard(seasonId: number, leagueId?: number): Promise<Array<{ fantasyTeam: FantasyTeam; user: User; rank: number }>>;

  // Gameweek Points
  getGameweekPoints(fantasyTeamId: number, gameweekId: number): Promise<GameweekPoints | undefined>;

  // Auth tokens
  setToken(token: string, userId: number): void;
  getUserIdByToken(token: string): number | undefined;
}

export class MemStorage implements IStorage {
  private usersMap = new Map<number, User>();
  private competitionsMap = new Map<number, Competition>();
  private seasonsMap = new Map<number, Season>();
  private gameweeksMap = new Map<number, Gameweek>();
  private clubsMap = new Map<number, Club>();
  private playersMap = new Map<number, Player>();
  private fantasyTeamsMap = new Map<number, FantasyTeam>();
  private fantasyPlayerSlotsMap = new Map<number, FantasyPlayerSlot>();
  private leaguesMap = new Map<number, League>();
  private leagueMembershipsMap = new Map<number, LeagueMembership>();
  private matchesMap = new Map<number, Match>();
  private playerStatsMap = new Map<number, PlayerStats>();
  private gameweekPointsMap = new Map<number, GameweekPoints>();
  private tokensMap = new Map<string, number>();

  private nextId = {
    user: 2,
    competition: 4,
    season: 4,
    gameweek: 4,
    club: 19,
    player: 81,
    fantasyTeam: 2,
    fantasyPlayerSlot: 15,
    league: 2,
    leagueMembership: 2,
    match: 16,
    playerStats: 100,
    gameweekPoints: 2,
  };

  constructor() {
    this.seed();
  }

  private seed() {
    // Demo user (password: demo123)
    const passwordHash = bcryptjs.hashSync("demo123", 10);
    this.usersMap.set(1, {
      id: 1,
      email: "demo@fantasy.hu",
      passwordHash,
      displayName: "Demo Játékos",
      avatarUrl: null,
      country: "HU",
      role: "ADMIN",
      createdAt: new Date("2026-01-01"),
    });

    // Additional demo users for leaderboard
    const demoUsers: Array<{ id: number; name: string; email: string }> = [
      { id: 2, name: "Kovács Péter", email: "kovacs@fantasy.hu" },
      { id: 3, name: "Nagy István", email: "nagy@fantasy.hu" },
      { id: 4, name: "Szabó Gábor", email: "szabo@fantasy.hu" },
      { id: 5, name: "Tóth Anna", email: "toth@fantasy.hu" },
      { id: 6, name: "Horváth Bence", email: "horvath@fantasy.hu" },
      { id: 7, name: "Varga Katalin", email: "varga@fantasy.hu" },
      { id: 8, name: "Kiss Tamás", email: "kiss@fantasy.hu" },
    ];
    for (const u of demoUsers) {
      this.usersMap.set(u.id, {
        id: u.id,
        email: u.email,
        passwordHash,
        displayName: u.name,
        avatarUrl: null,
        country: "HU",
        role: "USER",
        createdAt: new Date("2026-01-01"),
      });
    }
    this.nextId.user = 9;

    // Competitions
    this.competitionsMap.set(1, { id: 1, name: "EHF Champions League", type: "CUP", region: "Europe", logoUrl: null, isActive: true });
    this.competitionsMap.set(2, { id: 2, name: "Bundesliga", type: "LEAGUE", region: "Germany", logoUrl: null, isActive: true });
    this.competitionsMap.set(3, { id: 3, name: "Magyar NB I", type: "NATIONAL", region: "Hungary", logoUrl: null, isActive: true });

    // Seasons
    this.seasonsMap.set(1, { id: 1, competitionId: 1, name: "EHF CL 2025/26", startDate: new Date("2025-09-01"), endDate: new Date("2026-06-30"), isActive: true });
    this.seasonsMap.set(2, { id: 2, competitionId: 2, name: "Bundesliga 2025/26", startDate: new Date("2025-09-01"), endDate: new Date("2026-06-30"), isActive: true });
    this.seasonsMap.set(3, { id: 3, competitionId: 3, name: "NB I 2025/26", startDate: new Date("2025-09-01"), endDate: new Date("2026-06-30"), isActive: true });

    // Gameweeks
    this.gameweeksMap.set(1, { id: 1, seasonId: 1, name: "12. forduló", deadline: new Date("2026-03-19T18:00:00"), startDate: new Date("2026-03-19T19:00:00"), endDate: new Date("2026-03-22T22:00:00"), isActive: true, isFinished: false });
    this.gameweeksMap.set(2, { id: 2, seasonId: 2, name: "22. forduló", deadline: new Date("2026-03-19T18:00:00"), startDate: new Date("2026-03-19T19:00:00"), endDate: new Date("2026-03-22T22:00:00"), isActive: true, isFinished: false });
    this.gameweeksMap.set(3, { id: 3, seasonId: 3, name: "18. forduló", deadline: new Date("2026-03-19T18:00:00"), startDate: new Date("2026-03-19T19:00:00"), endDate: new Date("2026-03-22T22:00:00"), isActive: true, isFinished: false });

    // Clubs
    const ehfClubs = [
      { id: 1, name: "Paris Saint-Germain HB", country: "FR", competitionId: 1 },
      { id: 2, name: "FC Barcelona", country: "ES", competitionId: 1 },
      { id: 3, name: "Veszprém HC", country: "HU", competitionId: 1 },
      { id: 4, name: "THW Kiel", country: "DE", competitionId: 1 },
      { id: 5, name: "SG Flensburg-Handewitt", country: "DE", competitionId: 1 },
      { id: 6, name: "Montpellier HB", country: "FR", competitionId: 1 },
    ];
    const bundesligaClubs = [
      { id: 7, name: "THW Kiel", country: "DE", competitionId: 2 },
      { id: 8, name: "SG Flensburg-Handewitt", country: "DE", competitionId: 2 },
      { id: 9, name: "Rhein-Neckar Löwen", country: "DE", competitionId: 2 },
      { id: 10, name: "SC Magdeburg", country: "DE", competitionId: 2 },
      { id: 11, name: "TSV Hannover-Burgdorf", country: "DE", competitionId: 2 },
      { id: 12, name: "Füchse Berlin", country: "DE", competitionId: 2 },
    ];
    const nbClubs = [
      { id: 13, name: "Telekom Veszprém", country: "HU", competitionId: 3 },
      { id: 14, name: "Pick Szeged", country: "HU", competitionId: 3 },
      { id: 15, name: "Tatabányai SC", country: "HU", competitionId: 3 },
      { id: 16, name: "NEKA", country: "HU", competitionId: 3 },
      { id: 17, name: "Balatonfüredi KSE", country: "HU", competitionId: 3 },
      { id: 18, name: "Győri ETO", country: "HU", competitionId: 3 },
    ];
    [...ehfClubs, ...bundesligaClubs, ...nbClubs].forEach(c => {
      this.clubsMap.set(c.id, { ...c, logoUrl: null });
    });

    // Players - 80 players spread across clubs
    const positions = ["GK", "LW", "RW", "LB", "RB", "CB", "PIVOT"];
    const firstNames = [
      "Nikola", "Mikkel", "Sander", "Domagoj", "Kiril", "Rasmus", "Dika",
      "Máté", "Bence", "Dominik", "Aron", "Patrik", "Zsolt", "Gergő",
      "Kentin", "Elohim", "Hugo", "Andreas", "Magnus", "Lukas",
      "Tim", "Kai", "Juri", "Sebastian", "Fabian", "Julius", "Marcel",
      "Alex", "Rodrigo", "Dani", "Gonzalo", "Pablo", "Luka", "Ivan",
      "Petar", "Nedim", "Valentin", "Blaz", "Tin", "Nemanja",
      "Omar", "Filip", "Viktor", "Csaba", "Tamás", "László",
      "Ádám", "Richárd", "Norbert", "Balázs", "Zoltán", "Attila",
      "Yahia", "Mounir", "Karl", "Bjarte", "Torbjørn", "Erik",
      "Pavel", "Dmitry", "Artem", "Vladislav", "Sergey", "Andrey",
      "Jean-Jacques", "Cédric", "Valentin", "Romain", "Nicolas", "Kévin",
      "Henrik", "Mathias", "Emil", "Jonas", "Kristian", "Tobias",
      "Jannik", "Lasse", "Casper", "Oscar"
    ];
    const lastNames = [
      "Karabatić", "Hansen", "Sagosen", "Duvnjak", "Lazarov", "Lauge", "Mem",
      "Lékai", "Bánhidi", "Bodó", "Palasics", "Ligetvári", "Bóka", "Ancsin",
      "Mahé", "Prandi", "Descat", "Wolff", "Landin", "Nilsson",
      "Kneer", "Häfner", "Kastening", "Heymann", "Lemke", "Kühn", "Kohlbacher",
      "Dujshebaev", "Corrales", "Cindrić", "Pérez", "Maqueda", "Karačić", "Horvat",
      "Nenadić", "Rahimić", "Dupont", "Janc", "Srna", "Ilić",
      "Magnusson", "Jönsson", "Lindberg", "Ekberg", "Palicka", "Lagergren",
      "Ristovski", "Canellas", "Ólafsson", "Rösler", "Semper", "Vujović",
      "Omar", "Remili", "Holm", "Myrhol", "Christiansen", "Jacobsen",
      "Atman", "Shishkarev", "Dibirov", "Zhitnikov", "Vinogradov", "Gorbok",
      "Fabregas", "Guigou", "Porte", "Gérard", "Tournat", "Karabec",
      "Möller", "Gislason", "Wiencek", "Dahmke", "Weinhold", "Zeitz",
      "Kopljar", "Johannessen", "Kristensen", "Carlsbogård"
    ];

    let playerId = 1;
    const allClubIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    for (let i = 0; i < 80; i++) {
      const clubId = allClubIds[i % 18];
      const pos = positions[i % 7];
      const price = Math.round((8 + Math.random() * 7) * 10) / 10;
      const totalPts = Math.floor(Math.random() * 180);
      const form = Math.round((Math.random() * 12) * 10) / 10;
      const selectedPct = Math.round(Math.random() * 50 * 10) / 10;
      const injury = Math.random() < 0.1 ? (Math.random() < 0.5 ? "DOUBTFUL" : "OUT") : null;

      this.playersMap.set(playerId, {
        id: playerId,
        firstName: firstNames[i % firstNames.length],
        lastName: lastNames[i % lastNames.length],
        position: pos,
        clubId,
        photoUrl: null,
        price,
        totalPoints: totalPts,
        formPoints: form,
        selectedPercent: selectedPct,
        isActive: true,
        injuryStatus: injury,
      });
      playerId++;
    }
    this.nextId.player = playerId;

    // Demo fantasy team for user 1
    this.fantasyTeamsMap.set(1, {
      id: 1,
      userId: 1,
      seasonId: 1,
      name: "Magyar Sólymok",
      budget: 68.5,
      totalPoints: 342,
      createdAt: new Date("2026-01-15"),
    });

    // Fantasy team slots - 14 players
    const teamPlayers = [
      { playerId: 1, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 2, role: "STARTER", isCaptain: true, isViceCaptain: false },
      { playerId: 3, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 4, role: "STARTER", isCaptain: false, isViceCaptain: true },
      { playerId: 5, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 6, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 7, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 8, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 9, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 10, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 11, role: "STARTER", isCaptain: false, isViceCaptain: false },
      { playerId: 12, role: "BENCH", isCaptain: false, isViceCaptain: false },
      { playerId: 13, role: "BENCH", isCaptain: false, isViceCaptain: false },
      { playerId: 14, role: "BENCH", isCaptain: false, isViceCaptain: false },
    ];
    let slotId = 1;
    for (const tp of teamPlayers) {
      this.fantasyPlayerSlotsMap.set(slotId, {
        id: slotId,
        fantasyTeamId: 1,
        ...tp,
      });
      slotId++;
    }
    this.nextId.fantasyPlayerSlot = slotId;

    // Fantasy teams for other users
    const otherTeams = [
      { id: 2, userId: 2, name: "Budapesti Sasok", totalPoints: 378 },
      { id: 3, userId: 3, name: "Szegedi Viharok", totalPoints: 315 },
      { id: 4, userId: 4, name: "Debreceni Bikák", totalPoints: 295 },
      { id: 5, userId: 5, name: "Pécsi Párducok", totalPoints: 410 },
      { id: 6, userId: 6, name: "Miskolci Medvék", totalPoints: 365 },
      { id: 7, userId: 7, name: "Győri Griffek", totalPoints: 280 },
      { id: 8, userId: 8, name: "Kecskeméti Kakasok", totalPoints: 330 },
    ];
    for (const t of otherTeams) {
      this.fantasyTeamsMap.set(t.id, {
        id: t.id,
        userId: t.userId,
        seasonId: 1,
        name: t.name,
        budget: 60 + Math.random() * 30,
        totalPoints: t.totalPoints,
        createdAt: new Date("2026-01-15"),
      });
    }
    this.nextId.fantasyTeam = 9;

    // Sample league
    this.leaguesMap.set(1, {
      id: 1,
      name: "Magyar Fantasy Liga",
      seasonId: 1,
      creatorId: 1,
      inviteCode: "HAND2026",
      isPrivate: true,
      createdAt: new Date("2026-01-15"),
    });

    // League memberships
    let membershipId = 1;
    for (let uid = 1; uid <= 4; uid++) {
      this.leagueMembershipsMap.set(membershipId, {
        id: membershipId,
        leagueId: 1,
        userId: uid,
        fantasyTeamId: uid,
        joinedAt: new Date("2026-01-15"),
      });
      membershipId++;
    }
    this.nextId.leagueMembership = membershipId;

    // Matches - 5 per gameweek
    const matchData = [
      // EHF CL Gameweek 1
      { id: 1, gameweekId: 1, homeClubId: 1, awayClubId: 4, homeScore: 28, awayScore: 24, status: "FINISHED", startTime: new Date("2026-03-16T19:00:00") },
      { id: 2, gameweekId: 1, homeClubId: 2, awayClubId: 5, homeScore: 31, awayScore: 29, status: "LIVE", startTime: new Date("2026-03-16T20:45:00") },
      { id: 3, gameweekId: 1, homeClubId: 3, awayClubId: 6, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-20T19:00:00") },
      { id: 4, gameweekId: 1, homeClubId: 1, awayClubId: 3, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-21T19:00:00") },
      { id: 5, gameweekId: 1, homeClubId: 4, awayClubId: 6, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-22T17:00:00") },
      // Bundesliga Gameweek 2
      { id: 6, gameweekId: 2, homeClubId: 7, awayClubId: 10, homeScore: 26, awayScore: 23, status: "FINISHED", startTime: new Date("2026-03-16T15:30:00") },
      { id: 7, gameweekId: 2, homeClubId: 8, awayClubId: 11, homeScore: 33, awayScore: 30, status: "LIVE", startTime: new Date("2026-03-16T18:00:00") },
      { id: 8, gameweekId: 2, homeClubId: 9, awayClubId: 12, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-20T20:00:00") },
      { id: 9, gameweekId: 2, homeClubId: 10, awayClubId: 7, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-21T18:00:00") },
      { id: 10, gameweekId: 2, homeClubId: 12, awayClubId: 8, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-22T15:00:00") },
      // NB I Gameweek 3
      { id: 11, gameweekId: 3, homeClubId: 13, awayClubId: 14, homeScore: 30, awayScore: 27, status: "FINISHED", startTime: new Date("2026-03-16T16:00:00") },
      { id: 12, gameweekId: 3, homeClubId: 15, awayClubId: 16, homeScore: 25, awayScore: 22, status: "LIVE", startTime: new Date("2026-03-16T18:30:00") },
      { id: 13, gameweekId: 3, homeClubId: 17, awayClubId: 18, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-20T18:00:00") },
      { id: 14, gameweekId: 3, homeClubId: 14, awayClubId: 13, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-21T16:00:00") },
      { id: 15, gameweekId: 3, homeClubId: 16, awayClubId: 17, homeScore: 0, awayScore: 0, status: "SCHEDULED", startTime: new Date("2026-03-22T18:00:00") },
    ];
    for (const m of matchData) {
      this.matchesMap.set(m.id, m);
    }
    this.nextId.match = 16;

    // Player stats for finished/live matches
    let statsId = 1;
    const finishedOrLiveMatchIds = [1, 2, 6, 7, 11, 12];
    for (const matchId of finishedOrLiveMatchIds) {
      const match = this.matchesMap.get(matchId)!;
      // Get players for home and away clubs
      const homePlayers = Array.from(this.playersMap.values()).filter(p => p.clubId === match.homeClubId).slice(0, 4);
      const awayPlayers = Array.from(this.playersMap.values()).filter(p => p.clubId === match.awayClubId).slice(0, 4);
      for (const p of [...homePlayers, ...awayPlayers]) {
        const isGk = p.position === "GK";
        const goals = isGk ? Math.floor(Math.random() * 2) : Math.floor(Math.random() * 8);
        const assists = Math.floor(Math.random() * 4);
        const saves = isGk ? Math.floor(Math.random() * 15) : 0;
        const sevenMeterSaves = isGk ? Math.floor(Math.random() * 3) : 0;
        const twoMin = Math.random() < 0.2 ? 1 : 0;
        const yellowCards = Math.random() < 0.15 ? 1 : 0;
        const redCards = Math.random() < 0.03 ? 1 : 0;
        const pts = goals * 2 + assists * 1 + saves * 1 + sevenMeterSaves * 3 - twoMin - redCards * 3 + 1;
        this.playerStatsMap.set(statsId, {
          id: statsId,
          playerId: p.id,
          matchId,
          goals,
          assists,
          saves,
          sevenMeterSaves,
          yellowCards,
          twoMinPenalties: twoMin,
          redCards,
          fantasyPoints: Math.max(0, pts),
          minutesPlayed: 40 + Math.floor(Math.random() * 20),
        });
        statsId++;
      }
    }
    this.nextId.playerStats = statsId;

    // Gameweek points for demo team
    this.gameweekPointsMap.set(1, {
      id: 1,
      fantasyTeamId: 1,
      gameweekId: 1,
      points: 47,
    });
  }

  // Auth tokens
  setToken(token: string, userId: number): void {
    this.tokensMap.set(token, userId);
  }
  getUserIdByToken(token: string): number | undefined {
    return this.tokensMap.get(token);
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    return this.usersMap.get(id);
  }
  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.usersMap.values()).find(u => u.email === email);
  }
  async createUser(email: string, passwordHash: string, displayName: string): Promise<User> {
    const id = this.nextId.user++;
    const user: User = {
      id, email, passwordHash, displayName,
      avatarUrl: null, country: "HU", role: "USER",
      createdAt: new Date(),
    };
    this.usersMap.set(id, user);
    return user;
  }
  async getUsers(): Promise<User[]> {
    return Array.from(this.usersMap.values());
  }

  // Competitions
  async getCompetitions(): Promise<Competition[]> {
    return Array.from(this.competitionsMap.values());
  }

  // Seasons
  async getSeasons(competitionId?: number): Promise<Season[]> {
    const all = Array.from(this.seasonsMap.values());
    return competitionId ? all.filter(s => s.competitionId === competitionId) : all;
  }
  async getSeason(id: number): Promise<Season | undefined> {
    return this.seasonsMap.get(id);
  }

  // Gameweeks
  async getGameweeks(seasonId: number): Promise<Gameweek[]> {
    return Array.from(this.gameweeksMap.values()).filter(g => g.seasonId === seasonId);
  }
  async getActiveGameweek(): Promise<Gameweek | undefined> {
    return Array.from(this.gameweeksMap.values()).find(g => g.isActive && !g.isFinished);
  }

  // Clubs
  async getClubs(competitionId?: number): Promise<Club[]> {
    const all = Array.from(this.clubsMap.values());
    return competitionId ? all.filter(c => c.competitionId === competitionId) : all;
  }
  async getClub(id: number): Promise<Club | undefined> {
    return this.clubsMap.get(id);
  }

  // Players
  async getPlayers(filters?: { position?: string; clubId?: number; minPrice?: number; maxPrice?: number; search?: string }): Promise<Player[]> {
    let result = Array.from(this.playersMap.values());
    if (filters) {
      if (filters.position) result = result.filter(p => p.position === filters.position);
      if (filters.clubId) result = result.filter(p => p.clubId === filters.clubId);
      if (filters.minPrice !== undefined) result = result.filter(p => p.price >= filters.minPrice!);
      if (filters.maxPrice !== undefined) result = result.filter(p => p.price <= filters.maxPrice!);
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(p =>
          p.firstName.toLowerCase().includes(q) || p.lastName.toLowerCase().includes(q)
        );
      }
    }
    return result;
  }
  async getPlayer(id: number): Promise<Player | undefined> {
    return this.playersMap.get(id);
  }

  // Fantasy Teams
  async getFantasyTeam(userId: number, seasonId: number): Promise<FantasyTeam | undefined> {
    return Array.from(this.fantasyTeamsMap.values()).find(t => t.userId === userId && t.seasonId === seasonId);
  }
  async getFantasyTeamById(id: number): Promise<FantasyTeam | undefined> {
    return this.fantasyTeamsMap.get(id);
  }
  async createFantasyTeam(userId: number, seasonId: number, name: string): Promise<FantasyTeam> {
    const id = this.nextId.fantasyTeam++;
    const team: FantasyTeam = {
      id, userId, seasonId, name, budget: 100.0, totalPoints: 0, createdAt: new Date(),
    };
    this.fantasyTeamsMap.set(id, team);
    return team;
  }
  async getFantasyTeamSlots(fantasyTeamId: number): Promise<FantasyPlayerSlot[]> {
    return Array.from(this.fantasyPlayerSlotsMap.values()).filter(s => s.fantasyTeamId === fantasyTeamId);
  }
  async updateFantasyTeamSlots(fantasyTeamId: number, slots: Array<{ playerId: number; role: string; isCaptain: boolean; isViceCaptain: boolean }>): Promise<FantasyPlayerSlot[]> {
    // Remove existing slots
    for (const [key, val] of this.fantasyPlayerSlotsMap) {
      if (val.fantasyTeamId === fantasyTeamId) this.fantasyPlayerSlotsMap.delete(key);
    }
    // Add new
    const result: FantasyPlayerSlot[] = [];
    let totalCost = 0;
    for (const s of slots) {
      const id = this.nextId.fantasyPlayerSlot++;
      const slot: FantasyPlayerSlot = {
        id,
        fantasyTeamId,
        playerId: s.playerId,
        role: s.role,
        isCaptain: s.isCaptain,
        isViceCaptain: s.isViceCaptain,
      };
      this.fantasyPlayerSlotsMap.set(id, slot);
      result.push(slot);
      const player = this.playersMap.get(s.playerId);
      if (player) totalCost += player.price;
    }
    // Update budget
    const team = this.fantasyTeamsMap.get(fantasyTeamId);
    if (team) {
      team.budget = Math.round((100 - totalCost) * 10) / 10;
    }
    return result;
  }
  async getAllFantasyTeams(seasonId: number): Promise<FantasyTeam[]> {
    return Array.from(this.fantasyTeamsMap.values()).filter(t => t.seasonId === seasonId);
  }

  // Leagues
  async getPrivateLeagues(userId: number): Promise<League[]> {
    const memberLeagueIds = Array.from(this.leagueMembershipsMap.values())
      .filter(m => m.userId === userId)
      .map(m => m.leagueId);
    return Array.from(this.leaguesMap.values()).filter(l => memberLeagueIds.includes(l.id) || l.creatorId === userId);
  }
  async createLeague(name: string, seasonId: number, creatorId: number): Promise<League> {
    const id = this.nextId.league++;
    const inviteCode = randomUUID().slice(0, 8).toUpperCase();
    const league: League = {
      id, name, seasonId, creatorId, inviteCode, isPrivate: true, createdAt: new Date(),
    };
    this.leaguesMap.set(id, league);
    return league;
  }
  async joinLeague(inviteCode: string, userId: number, fantasyTeamId: number): Promise<LeagueMembership | null> {
    const league = Array.from(this.leaguesMap.values()).find(l => l.inviteCode === inviteCode);
    if (!league) return null;
    // Check if already member
    const existing = Array.from(this.leagueMembershipsMap.values()).find(
      m => m.leagueId === league.id && m.userId === userId
    );
    if (existing) return existing;
    const id = this.nextId.leagueMembership++;
    const membership: LeagueMembership = {
      id, leagueId: league.id, userId, fantasyTeamId, joinedAt: new Date(),
    };
    this.leagueMembershipsMap.set(id, membership);
    return membership;
  }
  async getLeagueById(id: number): Promise<League | undefined> {
    return this.leaguesMap.get(id);
  }
  async getLeagueMemberships(leagueId: number): Promise<LeagueMembership[]> {
    return Array.from(this.leagueMembershipsMap.values()).filter(m => m.leagueId === leagueId);
  }

  // Matches
  async getMatches(gameweekId: number): Promise<Match[]> {
    return Array.from(this.matchesMap.values()).filter(m => m.gameweekId === gameweekId);
  }

  // Player Stats
  async getPlayerStats(playerId: number, matchId?: number): Promise<PlayerStats[]> {
    let result = Array.from(this.playerStatsMap.values()).filter(s => s.playerId === playerId);
    if (matchId) result = result.filter(s => s.matchId === matchId);
    return result;
  }

  // Leaderboard
  async getLeaderboard(seasonId: number, leagueId?: number): Promise<Array<{ fantasyTeam: FantasyTeam; user: User; rank: number }>> {
    let teams = Array.from(this.fantasyTeamsMap.values()).filter(t => t.seasonId === seasonId);

    if (leagueId) {
      const memberUserIds = Array.from(this.leagueMembershipsMap.values())
        .filter(m => m.leagueId === leagueId)
        .map(m => m.userId);
      teams = teams.filter(t => memberUserIds.includes(t.userId));
    }

    teams.sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0));

    return teams.map((t, i) => ({
      fantasyTeam: t,
      user: this.usersMap.get(t.userId)!,
      rank: i + 1,
    })).filter(r => r.user);
  }

  // Gameweek Points
  async getGameweekPoints(fantasyTeamId: number, gameweekId: number): Promise<GameweekPoints | undefined> {
    return Array.from(this.gameweekPointsMap.values()).find(
      gp => gp.fantasyTeamId === fantasyTeamId && gp.gameweekId === gameweekId
    );
  }
}

export const storage = new MemStorage();
