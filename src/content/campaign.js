// Turns the big zone files into the list of levels the game plays, in order.
// A level's strength ("tier") rises smoothly: area 1 starts at 1, each level adds a little.

export function buildCampaign(areaFiles) {
  const areas = Object.entries(areaFiles)
    .map(([id, area]) => ({ id, ...area }))
    .sort((a, b) => a.order - b.order);

  const levels = [];
  for (const area of areas) {
    area.levels = area.levels.map((level, step) => ({
      id: `${area.id}-${step + 1}`,
      areaId: area.id,
      areaName: area.name,
      region: area.region,
      look: level.look ?? area.look,
      map: area.map,
      number: `${area.order}-${step + 1}`,
      step, // 0 for the area's first level
      last: step === area.levels.length - 1,
      tier: level.tier ?? area.order + step / area.levels.length,
      name: level.name,
      zones: level.zones.map((enemies, i) => ({ name: `Zone ${i + 1}`, enemies })),
    }));
    levels.push(...area.levels);
  }
  return { areas, levels };
}
