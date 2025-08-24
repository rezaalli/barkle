import { Check, Clock, AlertTriangle } from "lucide-react";

interface VaccinationCardProps {
  name: string;
  description: string;
  lastDate: string;
  nextDate: string;
  status: 'current' | 'due-soon' | 'overdue';
}

const statusConfig = {
  current: {
    icon: Check,
    bgColor: 'bg-green-100',
    iconColor: 'text-green-600',
    badgeColor: 'bg-green-100 text-green-700',
    badgeText: 'Current'
  },
  'due-soon': {
    icon: Clock,
    bgColor: 'bg-yellow-100', 
    iconColor: 'text-yellow-600',
    badgeColor: 'bg-yellow-100 text-yellow-700',
    badgeText: 'Due Soon'
  },
  'overdue': {
    icon: AlertTriangle,
    bgColor: 'bg-red-100',
    iconColor: 'text-red-600', 
    badgeColor: 'bg-red-100 text-red-700',
    badgeText: 'Overdue'
  }
};

export const VaccinationCard = ({ name, description, lastDate, nextDate, status }: VaccinationCardProps) => {
  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <div className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className={`w-10 h-10 ${config.bgColor} rounded-full flex items-center justify-center mr-3`}>
            <StatusIcon className={`w-5 h-5 ${config.iconColor}`} />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{name}</h4>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full ${config.badgeColor}`}>
          {config.badgeText}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">
        Last: {lastDate} • Next: {nextDate}
      </p>
    </div>
  );
};