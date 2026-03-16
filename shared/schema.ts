import { pgTable, text, integer, boolean, timestamp, real, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  country: text("country").default("HU"),
  role: text("role").notNull().default("USER"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Competitions (EHF CL, Bundesliga, NB I etc.)
export const competitions = pgTable("competitions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  region: text("region"),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").default(true),
});

// Seasons
export const seasons = pgTable("seasons", {
  id: serial("id").primaryKey(),
  competitionId: integer("competition_id").notNull(),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
});

// Gameweeks
export const gameweeks = pgTable("gameweeks", {
  id: serial("id").primaryKey(),
  seasonId: integer("season_id").notNull(),
  name: text("name").notNull(),
  deadline: timestamp("deadline").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(false),
  isFinished: boolean("is_finished").default(false),
});

// Real clubs
export const clubs = pgTable("clubs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country"),
  logoUrl: text("logo_url"),
  competitionId: integer("competition_id"),
});

// Real players
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  position: text("position").notNull(),
  clubId: integer("club_id").notNull(),
  photoUrl: text("photo_url"),
  price: real("price").notNull().default(10.0),
  totalPoints: integer("total_points").default(0),
  formPoints: real("form_points").default(0),
  selectedPercent: real("selected_percent").default(0),
  isActive: boolean("is_active").default(true),
  injuryStatus: text("injury_status"),
});

// Fantasy teams
export const fantasyTeams = pgTable("fantasy_teams", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  seasonId: integer("season_id").notNull(),
  name: text("name").notNull(),
  budget: real("budget").notNull().default(100.0),
  totalPoints: integer("total_points").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fantasy player slots
export const fantasyPlayerSlots = pgTable("fantasy_player_slots", {
  id: serial("id").primaryKey(),
  fantasyTeamId: integer("fantasy_team_id").notNull(),
  playerId: integer("player_id").notNull(),
  role: text("role").notNull().default("STARTER"),
  isCaptain: boolean("is_captain").default(false),
  isViceCaptain: boolean("is_vice_captain").default(false),
});

// Leagues (private)
export const leagues = pgTable("leagues", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  seasonId: integer("season_id").notNull(),
  creatorId: integer("creator_id").notNull(),
  inviteCode: text("invite_code").notNull().unique(),
  isPrivate: boolean("is_private").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// League memberships
export const leagueMemberships = pgTable("league_memberships", {
  id: serial("id").primaryKey(),
  leagueId: integer("league_id").notNull(),
  userId: integer("user_id").notNull(),
  fantasyTeamId: integer("fantasy_team_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Matches
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  gameweekId: integer("gameweek_id").notNull(),
  homeClubId: integer("home_club_id").notNull(),
  awayClubId: integer("away_club_id").notNull(),
  homeScore: integer("home_score").default(0),
  awayScore: integer("away_score").default(0),
  status: text("status").default("SCHEDULED"),
  startTime: timestamp("start_time").notNull(),
});

// Player match stats (for scoring)
export const playerStats = pgTable("player_stats", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").notNull(),
  matchId: integer("match_id").notNull(),
  goals: integer("goals").default(0),
  assists: integer("assists").default(0),
  saves: integer("saves").default(0),
  sevenMeterSaves: integer("seven_meter_saves").default(0),
  yellowCards: integer("yellow_cards").default(0),
  twoMinPenalties: integer("two_min_penalties").default(0),
  redCards: integer("red_cards").default(0),
  fantasyPoints: integer("fantasy_points").default(0),
  minutesPlayed: integer("minutes_played").default(0),
});

// Gameweek fantasy points per team
export const gameweekPoints = pgTable("gameweek_points", {
  id: serial("id").primaryKey(),
  fantasyTeamId: integer("fantasy_team_id").notNull(),
  gameweekId: integer("gameweek_id").notNull(),
  points: integer("points").default(0),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertFantasyTeamSchema = createInsertSchema(fantasyTeams).omit({ id: true, createdAt: true, totalPoints: true });
export const insertLeagueSchema = createInsertSchema(leagues).omit({ id: true, createdAt: true });
export const insertFantasyPlayerSlotSchema = createInsertSchema(fantasyPlayerSlots).omit({ id: true });
export const insertPlayerStatsSchema = createInsertSchema(playerStats).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Competition = typeof competitions.$inferSelect;
export type Season = typeof seasons.$inferSelect;
export type Gameweek = typeof gameweeks.$inferSelect;
export type Club = typeof clubs.$inferSelect;
export type Player = typeof players.$inferSelect;
export type FantasyTeam = typeof fantasyTeams.$inferSelect;
export type FantasyPlayerSlot = typeof fantasyPlayerSlots.$inferSelect;
export type InsertFantasyPlayerSlot = z.infer<typeof insertFantasyPlayerSlotSchema>;
export type League = typeof leagues.$inferSelect;
export type LeagueMembership = typeof leagueMemberships.$inferSelect;
export type Match = typeof matches.$inferSelect;
export type PlayerStats = typeof playerStats.$inferSelect;
export type GameweekPoints = typeof gameweekPoints.$inferSelect;
