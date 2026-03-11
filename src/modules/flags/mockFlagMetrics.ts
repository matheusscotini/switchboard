export interface FlagMetricPoint {
  date: string;
  evaluations: number;
  exposures: number;
  errors: number;
}

export interface FlagMetrics {
  totalEvaluations: number;
  exposureRate: number;
  errorRate: number;
  rollbackEvents: number;
  series: FlagMetricPoint[];
}

const metricsRegistry: Record<string, FlagMetrics> = {
  "1": {
    totalEvaluations: 18240,
    exposureRate: 84,
    errorRate: 0.6,
    rollbackEvents: 1,
    series: [
      { date: "Mon", evaluations: 2100, exposures: 1750, errors: 8 },
      { date: "Tue", evaluations: 2350, exposures: 1910, errors: 11 },
      { date: "Wed", evaluations: 2480, exposures: 2040, errors: 13 },
      { date: "Thu", evaluations: 2600, exposures: 2200, errors: 9 },
      { date: "Fri", evaluations: 2710, exposures: 2290, errors: 10 },
      { date: "Sat", evaluations: 1950, exposures: 1540, errors: 7 },
      { date: "Sun", evaluations: 2050, exposures: 1680, errors: 6 },
    ],
  },
  "2": {
    totalEvaluations: 26480,
    exposureRate: 51,
    errorRate: 1.2,
    rollbackEvents: 3,
    series: [
      { date: "Mon", evaluations: 3200, exposures: 1610, errors: 22 },
      { date: "Tue", evaluations: 3450, exposures: 1750, errors: 28 },
      { date: "Wed", evaluations: 3660, exposures: 1840, errors: 31 },
      { date: "Thu", evaluations: 3810, exposures: 1920, errors: 25 },
      { date: "Fri", evaluations: 4020, exposures: 2070, errors: 29 },
      { date: "Sat", evaluations: 4120, exposures: 2110, errors: 30 },
      { date: "Sun", evaluations: 4220, exposures: 2170, errors: 27 },
    ],
  },
  "3": {
    totalEvaluations: 9140,
    exposureRate: 76,
    errorRate: 0.3,
    rollbackEvents: 0,
    series: [
      { date: "Mon", evaluations: 980, exposures: 740, errors: 2 },
      { date: "Tue", evaluations: 1160, exposures: 880, errors: 3 },
      { date: "Wed", evaluations: 1250, exposures: 960, errors: 4 },
      { date: "Thu", evaluations: 1330, exposures: 1010, errors: 3 },
      { date: "Fri", evaluations: 1450, exposures: 1120, errors: 5 },
      { date: "Sat", evaluations: 1480, exposures: 1140, errors: 4 },
      { date: "Sun", evaluations: 1490, exposures: 1160, errors: 4 },
    ],
  },
  "4": {
    totalEvaluations: 4380,
    exposureRate: 22,
    errorRate: 0.9,
    rollbackEvents: 0,
    series: [
      { date: "Mon", evaluations: 480, exposures: 110, errors: 3 },
      { date: "Tue", evaluations: 530, exposures: 120, errors: 4 },
      { date: "Wed", evaluations: 610, exposures: 140, errors: 5 },
      { date: "Thu", evaluations: 640, exposures: 150, errors: 4 },
      { date: "Fri", evaluations: 680, exposures: 160, errors: 6 },
      { date: "Sat", evaluations: 700, exposures: 145, errors: 5 },
      { date: "Sun", evaluations: 740, exposures: 140, errors: 4 },
    ],
  },
  "5": {
    totalEvaluations: 15720,
    exposureRate: 91,
    errorRate: 0.4,
    rollbackEvents: 2,
    series: [
      { date: "Mon", evaluations: 1800, exposures: 1620, errors: 5 },
      { date: "Tue", evaluations: 2050, exposures: 1880, errors: 6 },
      { date: "Wed", evaluations: 2210, exposures: 2010, errors: 7 },
      { date: "Thu", evaluations: 2280, exposures: 2080, errors: 8 },
      { date: "Fri", evaluations: 2350, exposures: 2140, errors: 9 },
      { date: "Sat", evaluations: 2480, exposures: 2260, errors: 10 },
      { date: "Sun", evaluations: 2550, exposures: 2330, errors: 8 },
    ],
  },
};

export function getFlagMetrics(flagId: string): FlagMetrics {
  return (
    metricsRegistry[flagId] ?? {
      totalEvaluations: 0,
      exposureRate: 0,
      errorRate: 0,
      rollbackEvents: 0,
      series: [],
    }
  );
}