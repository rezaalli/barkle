import { MatchStats as MatchStatsType } from "@/types/match";

interface MatchStatsProps {
  stats: MatchStatsType;
}

export const MatchStats = ({ stats }: MatchStatsProps) => {
  return (
    <div className="bg-card px-4 py-4 border-b border-border">
      <div className="flex justify-between items-center">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-primary">{stats.newMatches}</h3>
          <p className="text-xs text-muted-foreground font-medium">New Matches</p>
        </div>
        <div className="text-center">
          <h3 className="text-2xl font-bold text-secondary">{stats.totalMatches}</h3>
          <p className="text-xs text-muted-foreground font-medium">Total Matches</p>
        </div>
        <div className="text-center">
          <h3 className="text-2xl font-bold text-accent">{stats.scheduledPlaydates}</h3>
          <p className="text-xs text-muted-foreground font-medium">Playdates Set</p>
        </div>
      </div>
    </div>
  );
};