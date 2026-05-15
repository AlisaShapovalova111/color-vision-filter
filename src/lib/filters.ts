import type { FilterPayload, Matrix3x3 } from "./types";
import { FILTER_SVG_ID } from "./constants";
import { getSimulationMatrix } from "./matrices";
import { getCorrectionMatrix } from "./daltonize";

/**
 * Преобразует матрицу 3x3 в строку из 20 значений, которую ожидает feColorMatrix.
 * feColorMatrix ожидает матрицу 4x5 (RGBA + offset) в порядке row-major.
 *
 * Наша матрица 3x3 описывает преобразование RGB->RGB; для alpha добавляется единичное значение, а offsets равны нулю.
 * Схема: [r0 r1 r2 0 0  g0 g1 g2 0 0  b0 b1 b2 0 0  0 0 0 1 0]
 */
function matrix3x3ToFeValues(m: Matrix3x3): string {
  return [
    m[0], m[1], m[2], 0, 0,
    m[3], m[4], m[5], 0, 0,
    m[6], m[7], m[8], 0, 0,
    0, 0, 0, 1, 0,
  ]
    .map((v) => v.toFixed(6))
    .join(" ");
}

/**
 * Собирает SVG-строку, содержащую фильтр CVD.
 *
 * Важно: `color-interpolation-filters="linearRGB"` обязателен,
 * потому что матрицы Machado работают в линейном пространстве RGB.
 */
export function buildSvgFilter(payload: FilterPayload): string {
  const { cvdType, applicationType, severity } = payload;

  let matrix: Matrix3x3;
  if (applicationType === "correction") {
    matrix = getCorrectionMatrix(cvdType, severity);
  } else {
    matrix = getSimulationMatrix(cvdType, severity);
  }

  const values = matrix3x3ToFeValues(matrix);

  return `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden">
  <defs>
    <filter id="${FILTER_SVG_ID}" color-interpolation-filters="linearRGB">
      <feColorMatrix type="matrix" values="${values}" />
    </filter>
  </defs>
</svg>`;
}
