import React, { useMemo } from 'react';

const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  }
})();

function qrGfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}

function qrReedSolomon(dataBytes: number[], ecCount: number): number[] {
  let gen = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= qrGfMul(gen[j], QR_GF_EXP[i]);
    }
    gen = next;
  }

  const rem = new Array<number>(ecCount).fill(0);
  for (let i = 0; i < dataBytes.length; i++) {
    const factor = (rem.shift() ?? 0) ^ dataBytes[i];
    rem.push(0);
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] ^= qrGfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

function qrComputeFormatBits(eccLevelBits: number, maskIndex: number): number {
  const data = (eccLevelBits << 3) | maskIndex;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) {
      rem ^= 0x537 << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function qrEvaluatePenalty(grid: number[][]): number {
  const size = grid.length;
  let penalty = 0;

  for (let r = 0; r < size; r++) {
    let runColor = grid[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = grid[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  const checkPattern = (arr: number[]): number => {
    let count = 0;
    for (let i = 0; i <= arr.length - 11; i++) {
      const p1 =
        arr[i] === 1 &&
        arr[i + 1] === 0 &&
        arr[i + 2] === 1 &&
        arr[i + 3] === 1 &&
        arr[i + 4] === 1 &&
        arr[i + 5] === 0 &&
        arr[i + 6] === 1 &&
        arr[i + 7] === 0 &&
        arr[i + 8] === 0 &&
        arr[i + 9] === 0 &&
        arr[i + 10] === 0;
      const p2 =
        arr[i] === 0 &&
        arr[i + 1] === 0 &&
        arr[i + 2] === 0 &&
        arr[i + 3] === 0 &&
        arr[i + 4] === 1 &&
        arr[i + 5] === 0 &&
        arr[i + 6] === 1 &&
        arr[i + 7] === 1 &&
        arr[i + 8] === 1 &&
        arr[i + 9] === 0 &&
        arr[i + 10] === 1;
      if (p1 || p2) count += 40;
    }
    return count;
  };
  for (let r = 0; r < size; r++) {
    penalty += checkPattern(grid[r]);
  }
  for (let c = 0; c < size; c++) {
    const col: number[] = [];
    for (let r = 0; r < size; r++) col.push(grid[r][c]);
    penalty += checkPattern(col);
  }

  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 1) dark++;
    }
  }
  const pct = (dark * 100) / (size * size);
  const k = Math.min(Math.abs(Math.floor(pct / 5) * 5 - 50), Math.abs(Math.ceil(pct / 5) * 5 - 50));
  penalty += (k / 5) * 10;

  return penalty;
}

export function generateQRMatrix(text: string): number[][] {
  const encoder = new TextEncoder();
  let utf8Bytes = Array.from(encoder.encode(text || 'GCMS-DEFAULT'));

  const useV4 = utf8Bytes.length > 53;
  const maxBytes = useV4 ? 78 : 53;
  if (utf8Bytes.length > maxBytes) {
    utf8Bytes = utf8Bytes.slice(0, maxBytes);
  }

  const size = useV4 ? 33 : 29;
  const dataCodewordCount = useV4 ? 80 : 55;
  const ecCodewordCount = useV4 ? 20 : 15;
  const alignCenter = useV4 ? 26 : 22;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };
  pushBits(0b0100, 4);
  pushBits(utf8Bytes.length, 8);
  for (const b of utf8Bytes) pushBits(b, 8);

  const maxDataBits = dataCodewordCount * 8;
  const terminatorLen = Math.min(4, maxDataBits - bits.length);
  pushBits(0, terminatorLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataBytes.push(byte);
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (dataBytes.length < dataCodewordCount) {
    dataBytes.push(padBytes[padIdx % 2]);
    padIdx++;
  }

  const ecBytes = qrReedSolomon(dataBytes, ecCodewordCount);
  const allCodewords = [...dataBytes, ...ecBytes];
  const bitStream: number[] = [];
  for (const cw of allCodewords) {
    for (let b = 7; b >= 0; b--) bitStream.push((cw >> b) & 1);
  }
  for (let i = 0; i < 7; i++) bitStream.push(0);

  const baseGrid: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFunc = (r: number, c: number, val: number) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      baseGrid[r][c] = val;
      isFunction[r][c] = true;
    }
  };

  const placeFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          setFunc(rr, cc, 0);
        } else if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
          setFunc(rr, cc, 1);
        } else {
          setFunc(rr, cc, 0);
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const val = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0) ? 1 : 0;
      setFunc(alignCenter + r, alignCenter + c, val);
    }
  }

  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0 ? 1 : 0);
    setFunc(i, 6, i % 2 === 0 ? 1 : 0);
  }

  setFunc(size - 8, 8, 1);
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      setFunc(8, i, 0);
      setFunc(i, 8, 0);
    }
  }
  for (let i = 0; i < 7; i++) setFunc(size - 1 - i, 8, 0);
  for (let i = 0; i < 8; i++) setFunc(8, size - 8 + i, 0);

  let bitIdx = 0;
  let goingUp = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunction[row][c]) {
          baseGrid[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx] : 0;
          bitIdx++;
        }
      }
    }
    goingUp = !goingUp;
  }

  const maskFns: Array<(r: number, c: number) => boolean> = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  ];

  let bestGrid: number[][] = baseGrid;
  let bestPenalty = Infinity;

  for (let maskIdx = 0; maskIdx < 8; maskIdx++) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (!isFunction[r][c] && maskFns[maskIdx](r, c) ? val ^ 1 : val))
    );

    const fmt = qrComputeFormatBits(0b01, maskIdx);
    const fmtBits: number[] = [];
    for (let b = 14; b >= 0; b--) fmtBits.push((fmt >> b) & 1);

    const tlCoords: Array<[number, number]> = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    tlCoords.forEach(([r, c], i) => {
      candidate[r][c] = fmtBits[i];
    });

    for (let i = 0; i < 7; i++) {
      candidate[size - 1 - i][8] = fmtBits[i];
    }
    for (let i = 0; i < 8; i++) {
      candidate[8][size - 8 + i] = fmtBits[7 + i];
    }

    const penalty = qrEvaluatePenalty(candidate);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestGrid = candidate;
    }
  }

  return bestGrid;
}

interface TreeQRCodeProps {
  value: string;
  size?: number;
  id?: string;
}

export const TreeQRCode: React.FC<TreeQRCodeProps> = ({ value, size = 160, id }) => {
  const matrix = useMemo(() => generateQRMatrix(value || 'GCMS-DEFAULT'), [value]);
  const cellCount = matrix.length;
  const quietZone = 4;
  const totalUnits = cellCount + quietZone * 2;

  return (
    <svg
      id={id}
      width={size}
      height={size}
      viewBox={`0 0 ${totalUnits} ${totalUnits}`}
      className="bg-white rounded-xl border border-emerald-200 shadow-sm"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code for ${value}`}
    >
      <rect width={totalUnits} height={totalUnits} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell === 1 ? (
            <rect
              key={`${r}-${c}`}
              x={c + quietZone}
              y={r + quietZone}
              width={1}
              height={1}
              fill="#064e3b"
            />
          ) : null
        )
      )}
    </svg>
  );
};
