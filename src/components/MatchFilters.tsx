import { Button } from "@/components/ui/button";

interface MatchFiltersProps {
  activeFilter: 'new' | 'recent' | 'all';
  onFilterChange: (filter: 'new' | 'recent' | 'all') => void;
}

const filters = [
  { id: 'new', label: 'New' },
  { id: 'recent', label: 'Recent' },
  { id: 'all', label: 'All' },
] as const;

export const MatchFilters = ({ activeFilter, onFilterChange }: MatchFiltersProps) => {
  return (
    <div className="bg-card px-4 py-3 border-b border-border">
      <div className="flex space-x-1">
        {filters.map((filter) => (
          <Button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            variant={activeFilter === filter.id ? "default" : "outline"}
            size="sm"
            className={`flex-1 ${
              activeFilter === filter.id 
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            }`}
          >
            {filter.label}
          </Button>
        ))}
      </div>
    </div>
  );
};