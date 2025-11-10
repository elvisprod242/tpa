import { Conducteur } from '@/lib/types';
import { Avatar, AvatarFallback } from '../ui/avatar';

type TopDriverData = {
  driver?: Conducteur;
  totalDistance: number;
}

const getDriverInitials = (driverName?: string | null) => {
  if (!driverName) return '??';
  const parts = driverName.split(' ');
  if (parts.length > 1 && parts[0] && parts[1]) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return driverName.substring(0, 2).toUpperCase();
};

export function TopDrivers({ topDrivers }: { topDrivers: TopDriverData[] }) {
  return (
    <div className="space-y-4">
        {topDrivers.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">Aucune donnée de distance pour ce partenaire.</p>
        )}
      {topDrivers.map(({ driver, totalDistance }) => (
        <div key={driver?.id || totalDistance} className="flex items-center">
          <Avatar className="h-9 w-9">
            <AvatarFallback>{getDriverInitials(driver ? `${driver.prenom} ${driver.nom}`: 'Inconnu')}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">
              {driver ? `${driver.prenom} ${driver.nom}` : 'Conducteur Inconnu'}
            </p>
            <p className="text-sm text-muted-foreground">
              Total parcouru
            </p>
          </div>
          <div className="ml-auto font-medium">{totalDistance} km</div>
        </div>
      ))}
    </div>
  );
}
