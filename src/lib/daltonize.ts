import type { CvdType, Matrix3x3 } from "./types";
import { getSimulationMatrix, interpolateMatrix } from "./matrices";

const IDENTITY: Matrix3x3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * Умножает две матрицы 3x3 в порядке row-major.
 */
export function multiplyMatrices(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6],
    a[0] * b[1] + a[1] * b[4] + a[2] * b[7],
    a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6],
    a[3] * b[1] + a[4] * b[4] + a[5] * b[7],
    a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6],
    a[6] * b[1] + a[7] * b[4] + a[8] * b[7],
    a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

/**
 * Складывает две матрицы 3x3 поэлементно.
 */
export function addMatrix(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return a.map((v, i) => v + b[i]) as Matrix3x3;
}

/**
 * Вычитает матрицу `b` из матрицы `a` поэлементно.
 */
export function subtractMatrix(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  return a.map((v, i) => v - b[i]) as Matrix3x3;
}

/**
 * Матрицы переноса ошибки.
 * Они перенаправляют "потерянную" цветовую информацию в каналы,
 * которые пользователь всё ещё может воспринимать.
 *
 * Protan/Deutan: ошибки красного/зелёного канала переносятся в синий+зелёный.
 * Tritan: ошибки синего канала переносятся в красный+зелёный.
 */
const SHIFT_MATRICES: Record<string, Matrix3x3> = {
  protan: [
    0, 0, 0,
    0.7, 1, 0,
    0.7, 0, 1,
  ],
  deutan: [
    1, 0.7, 0,
    0, 0, 0,
    0, 0.7, 1,
  ],
  tritan: [
    1, 0, 0.7,
    0, 1, 0.7,
    0, 0, 0,
  ],
};

function getShiftKey(cvdType: CvdType): string {
  if (cvdType.startsWith("protan")) return "protan";
  if (cvdType.startsWith("deutan")) return "deutan";
  if (cvdType.startsWith("tritan")) return "tritan";
  // Для achromatopsia/achromatomaly используем сбалансированный перенос
  return "deutan";
}

/**
 * Вычисляет матрицу дальтонизации (коррекции).
 *
 * Формула: CorrectionMatrix = I + Shift x (I - Sim)
 *
 * Где:
 * - Sim = матрица симуляции для выбранного типа CVD и степени тяжести
 * - Shift = матрица перераспределения ошибки
 * - I = единичная матрица
 *
 * Идея такая: вычислить, какие цвета теряются (I - Sim), перенаправить их
 * через Shift в различимые каналы, а затем добавить обратно к исходному (I +).
 */
export function getCorrectionMatrix(cvdType: CvdType, severity: number): Matrix3x3 {
  if (cvdType === "normal") return [...IDENTITY];

  const sim = getSimulationMatrix(cvdType, severity);
  const error = subtractMatrix(IDENTITY, sim); // I - Sim
  const shift = SHIFT_MATRICES[getShiftKey(cvdType)];
  const shifted = multiplyMatrices(shift, error); // Shift x (I - Sim)

  return addMatrix(IDENTITY, shifted); // I + Shift x (I - Sim)
}

export { interpolateMatrix };
