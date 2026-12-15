import { Tournament } from "../domain/tournament";
import { Match } from "./match";
import { Player } from "./player";
import { Team } from "./team";
import { Round } from "./round";
import { Place } from "../../places/domain/place";
import { Referee } from "../../referees/domain/referee";
import { TeamStats } from "./standings";
import { DashboardStats } from "./dashboard-stats";
import { PublicMatchDetails } from "./public-match-details";
import { PublicTeamProfile } from "./public-team-profile";

export interface TournamentRepository {
  save: (tournament: Tournament) => Promise<Tournament>;
  get: (id: string) => Promise<Tournament | null>;
  getBySlug: (slug: string) => Promise<Tournament | null>;
  getAll: () => Promise<Tournament[]>;
  getMyTournaments: () => Promise<Tournament[]>;
  getDashboardStats: () => Promise<DashboardStats>;
  deleteTournament: (tournamentId: string) => Promise<void>;
  deleteTeam: (teamId: string) => Promise<void>;
  getTeamPublicInfo: (teamId: string) => Promise<{ team: Team; players: Array<{ id: string; name: string; nickname: string; dorsal?: number; registered: boolean }> } | null>;
  getPublicTeamProfile: (tournamentId: string, teamId: string) => Promise<PublicTeamProfile | null>;
  claimPlayer: (playerId: string) => Promise<void>;
  deletePlayer: (playerId: string) => Promise<void>;
  deletePlace: (placeId: string) => Promise<void>;
  updatePlace: (placeId: string, place: Partial<Omit<import("../../places/domain/place").Place, "id" | "tournamentId">>) => Promise<void>;
  deleteRound: (roundId: string) => Promise<void>;
  deleteReferee: (refereeId: string) => Promise<void>;

  saveTeam: ({
    tournamentId,
    team,
  }: {
    tournamentId: string;
    team: Team;
  }) => Promise<void>;
  updateTeam: (team: Team) => Promise<void>;
  getAllTeamsByTournamentId: (tournamentId: string) => Promise<Team[]>;
  savePlayer: ({
    teamId,
    player,
  }: {
    teamId: string;
    player: Player;
  }) => Promise<void>;
  updatePlayer: (player: Player) => Promise<void>;

  saveRound: ({
    tournamentId,
    round,
  }: {
    tournamentId: string;
    round: Round;
  }) => Promise<void>;
  getRoundsByTournamentId: (tournamentId: string) => Promise<Round[]>;

  saveMatch: ({
    tournamentId,
    match,
  }: {
    tournamentId: string;
    match: Match;
  }) => Promise<void>;
  updateMatch: (match: Match) => Promise<void>;
  deleteMatch: (matchId: string) => Promise<void>;
  getMatchesByTournamentId: (tournamentId: string) => Promise<Match[]>;
  getMatchesByRefereeId: (refereeId: string) => Promise<Match[]>;
  getMatchById: (id: string) => Promise<Match | null>;
  getPublicMatchDetails: (tournamentId: string, matchId: string) => Promise<PublicMatchDetails | null>;
  addMatchResult: (
    matchId: string,
    result: { scoreA: number; scoreB: number },
  ) => Promise<void>;
  addMatchIncident: (
    matchId: string,
    incident: Omit<Match["incidents"][0], "id">,
  ) => Promise<Match>;
  deleteMatchIncident: (matchId: string, incidentId: string) => Promise<Match>;
  getPlacesByTournamentId: (tournamentId: string) => Promise<Place[]>;
  getRefereesByTournamentId: (tournamentId: string) => Promise<Referee[]>;
  getAllReferees: () => Promise<Referee[]>;
  getRefereeMe: () => Promise<Referee | null>;
	getPlayerMe: () => Promise<Player | null>;
	getMyTeams: () => Promise<Team[]>;
	getMyMatches: () => Promise<Match[]>;
	getMyStats: () => Promise<Record<string, { team: Team; statistics: Player["statistics"] }>>;
  saveReferee: ({
    tournamentId,
    referee,
  }: {
    tournamentId: string;
    referee: Referee;
  }) => Promise<void>;
  updateReferee: (referee: Referee) => Promise<void>;
  updateTournament: (tournament: Tournament) => Promise<Tournament>;
  getStandings: (tournamentId: string) => Promise<TeamStats[]>;
  generateFixtures: (tournamentId: string) => Promise<void>;
  generateScenario: (params: {
    tournamentName: string;
    startDate: string;
    endDate: string;
    teamsCount: number;
    playersPerTeam: number;
    placesCount: number;
    refereesCount: number;
    mode?: "random" | "guided";
  }) => Promise<{ tournamentId: string; tournament: Tournament }>;
}
