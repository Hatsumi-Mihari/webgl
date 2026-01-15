export function orthoPixel(width: number, height: number): Float32Array{
    return new Float32Array([
        2 / width, 0, 0, 0,
        0, -2 / height, 0, 0,
        0, 0, -1, 0,
        -1, 1, 0, 1
    ]);
}

export function identity(): Float32Array {
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        0, 0, 0, 1
    ]);
}

export function translate(tx: number, ty: number, tz: number = 0): Float32Array {
    return new Float32Array([
        1, 0, 0, 0,
        0, 1, 0, 0,
        0, 0, 1, 0,
        tx, ty, tz, 1
    ]);
}

export function scaleM(sx: number, sy: number): Float32Array {
    return new Float32Array([
        sx, 0,  0, 0,
        0, sy,  0, 0,
        0,  0,  1, 0,
        0,  0,  0, 1
    ]);
}
export function rotate(degrees: number): Float32Array {
    const rad = degrees * Math.PI / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return new Float32Array([
        c,  s, 0, 0,
        -s,  c, 0, 0,
        0,  0, 1, 0,
        0,  0, 0, 1
    ]);
}

export function multiplyMatrix(a: Float32Array, b: Float32Array): Float32Array {
    const out = new Float32Array(16);
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            out[col * 4 + row] =
                a[row] * b[col * 4] +
                a[row + 4] * b[col * 4 + 1] +
                a[row + 8] * b[col * 4 + 2] +
                a[row + 12] * b[col * 4 + 3];
        }
    }
    return out;
}