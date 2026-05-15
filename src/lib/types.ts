export type CvdType =
  | "normal"
  | "protanopia"
  | "protanomaly"
  | "deuteranopia"
  | "deuteranomaly"
  | "tritanopia"
  | "tritanomaly"
  | "achromatopsia"
  | "achromatomaly";

export type ApplicationType = "simulation" | "correction";

export type SeverityPreset = "mild" | "moderate" | "severe";

export type ThemeMode = "system" | "light" | "dark";

/** Цветовая матрица 3x3, хранящаяся как плоский массив из 9 элементов в порядке row-major. */
export type Matrix3x3 = [
  number, number, number,
  number, number, number,
  number, number, number,
];

export interface ColorAidSettings {
  enabled: boolean;
  cvdType: CvdType;
  applicationType: ApplicationType;
  severityPreset: SeverityPreset;
  contrast: number;
  blacklistedDomains: string[];
  theme: ThemeMode;
}

export interface FilterPayload {
  enabled: boolean;
  cvdType: CvdType;
  applicationType: ApplicationType;
  severity: number;
  contrast: number;
}
