export interface PublicTeamProfile {
  team: {
    id: string;
    name: string;
    crestUrl?: string;
    kitColor?: string;
    kitPattern?: string;
    kitColors?: string[];
  };
  players: Array<{
    displayName: string;
    dorsal?: number;
    position?: string;
  }>;
}
