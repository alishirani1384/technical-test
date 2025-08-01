export type DataPoint = [number, number | (number | null)[] | null];

export interface ChartData {
  title: string;
  data: DataPoint[];
}