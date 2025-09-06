import { MatchStats as MatchStatsType } from "@/types/match";
interface MatchStatsProps {
  stats: MatchStatsType;
}
export const MatchStats = ({
  stats
}: MatchStatsProps) => {
  return (
    <div className="grid grid-cols-3 gap-4 p-4 bg-card rounded-lg mx-4 mb-4">
      <div className="text-center">
        <div className="text-2xl font-bold text-primary">{stats.newMatches}</div>
        <div className="text-sm text-muted-foreground">New</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-primary">{stats.totalMatches}</div>
        <div className="text-sm text-muted-foreground">Total</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-primary">{stats.scheduledPlaydates}</div>
        <div className="text-sm text-muted-foreground">Playdates</div>
      </div>
    </div>
  );
};