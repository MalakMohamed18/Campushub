import { useEffect, useState } from 'react';
import { ZONES, zoneCount } from '@campushub/shared';

export function useZones() {
  const fallback = ZONES.map((z) => ({ ...z, count: zoneCount(z.id) }));
  const [zones, setZones] = useState(fallback);
  useEffect(() => {
    let alive = true;
    import('../lib/api.js').then(({ api }) =>
      api.zones().then((d) => alive && d.length && setZones(d)).catch(() => {})
    );
    return () => { alive = false; };
  }, []);
  return zones;
}
