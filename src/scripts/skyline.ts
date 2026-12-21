// Shared Toronto skyline geometry + WebGL2 helpers (used by /draft/1, /draft/2, /draft/3).

export const FULLSCREEN_VS = `#version 300 es
void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const BLD_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aMeta; // layer, window seed (<0 = none)
uniform vec4 uView;
out vec2 vPos;
flat out int vLayer;
flat out float vSeed;
void main() {
    vPos = aPos;
    vLayer = int(aMeta.x);
    vSeed = aMeta.y;
    gl_Position = vec4((aPos - uView.xy) / uView.zw * 2.0 - 1.0, 0.0, 1.0);
}`;

// World units ≈ pixels of the reference photo: x left→right, y = height above the waterline.
// Layers: 0 hazy backdrop, 1 far (financial core), 2 mid, 3 near (waterfront).
export type B = [x0: number, x1: number, h: number, layer: number];
export const BUILDINGS: B[] = [
    // west: Liberty Village / CityPlace condos
    [-330, -290, 70, 3],
    [-290, -250, 95, 2],
    [-250, -215, 60, 3],
    [-215, -170, 120, 2],
    [-170, -140, 85, 3],
    [-140, -95, 140, 2],
    [-95, -60, 100, 3],
    [-60, -20, 75, 3],
    [0, 38, 92, 2],
    [45, 87, 117, 2],
    // around Rogers Centre and the CN Tower
    [280, 292, 132, 3],
    [290, 325, 147, 3],
    [318, 352, 77, 3],
    [352, 385, 120, 2],
    [413, 458, 77, 3],
    // South Core / waterfront towers
    [460, 505, 209, 2],
    [518, 572, 154, 2],
    [570, 612, 184, 2],
    [628, 656, 189, 1],
    [600, 652, 102, 3],
    [652, 692, 97, 3],
    [698, 760, 124, 3],
    [760, 800, 117, 3],
    [786, 806, 134, 2],
    [800, 865, 159, 2],
    [878, 926, 176, 1],
    [868, 920, 152, 2],
    // Financial District
    [918, 970, 264, 1],
    [968, 1015, 216, 1],
    [1020, 1062, 212, 1],
    [1072, 1120, 249, 1],
    [1125, 1170, 232, 1],
    [1040, 1100, 184, 2],
    [1165, 1200, 202, 2],
    [1028, 1080, 160, 3],
    [1085, 1125, 150, 3],
    [850, 1020, 67, 3],
    // east: St. Lawrence / Distillery
    [1200, 1240, 180, 1],
    [1235, 1275, 150, 2],
    [1270, 1300, 210, 1],
    [1300, 1345, 120, 3],
    [1340, 1380, 165, 2],
    [1380, 1410, 95, 3],
    [1410, 1450, 140, 2],
    [1450, 1490, 80, 3],
    [1490, 1540, 110, 2],
    [1540, 1590, 70, 3],
    [1590, 1650, 90, 2],
    [1650, 1700, 55, 3],
];
export const MASTS: B[] = [
    [941, 946, 312, 1],
    [1024, 1028, 242, 1],
    [1146, 1150, 262, 1],
];
// CN Tower profile at x = 390: [h0, halfWidth0, h1, halfWidth1]
export const CN_X = 390;
export const CN: number[][] = [
    [0, 28, 60, 20],
    [60, 20, 200, 14],
    [200, 14, 340, 12],
    [340, 12, 352, 24],
    [352, 24, 362, 25],
    [362, 22, 384, 22],
    [384, 22, 392, 14],
    [392, 7, 470, 6],
    [470, 9, 482, 9],
    [482, 4, 592, 0.8],
];

/** Rogers Centre dome height at x (podium top 40, spans x 38…278). */
export const dome = (x: number) =>
    40 + 64 * Math.sqrt(Math.max(0, 1 - ((x - 158) / 120) ** 2));

// Neon strip seeds (only emitted when neon = true): -2 cyan, -3 magenta, -4 amber, -5 blinking red.
export const NEON_CYAN = -2,
    NEON_MAGENTA = -3,
    NEON_RED = -5;

/** Interleaved [x, y, layer, seed] triangles, back layer first. */
export function buildGeometry(neon = false): Float32Array {
    const layers: number[][] = [[], [], [], []];
    const quad = (l: number, s: number, ...p: number[]) => {
        for (const i of [0, 1, 2, 0, 2, 3])
            layers[l].push(p[i * 2], p[i * 2 + 1], l, s);
    };
    const rect = (x0: number, x1: number, h: number, l: number, s: number) =>
        quad(l, s, x0, -4, x1, -4, x1, h, x0, h);

    // backdrop: deterministic pseudo-random low-rise fill
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = -500; x < 1700;) {
        const w = 25 + rnd() * 30;
        const core = x > 400 && x < 1250 ? 70 : 0;
        rect(x, x + w, 30 + rnd() * (90 + core), 0, -1);
        x += w;
    }
    BUILDINGS.forEach(([x0, x1, h, l], i) => {
        rect(x0, x1, h, l, i);
        // roofline strip, pushed right after its building so nearer layers still cover it
        if (neon) quad(l, -2 - (i % 3), x0, h - 1.5, x1, h - 1.5, x1, h, x0, h);
    });
    MASTS.forEach(([x0, x1, h, l]) => {
        rect(x0, x1, h, l, -1);
        if (neon)
            quad(
                l,
                NEON_RED,
                x0 - 1.5,
                h,
                x1 + 1.5,
                h,
                x1 + 1.5,
                h + 3,
                x0 - 1.5,
                h + 3,
            );
    });
    for (const [h0, w0, h1, w1] of CN) {
        quad(2, -1, CN_X - w0, h0, CN_X + w0, h0, CN_X + w1, h1, CN_X - w1, h1);
        if (!neon) continue;
        const s = h0 >= 340 && h1 <= 392 ? NEON_MAGENTA : NEON_CYAN;
        const t0 = Math.min(1.5, w0),
            t1 = Math.min(1.5, w1);
        quad(
            2,
            s,
            CN_X - w0,
            h0,
            CN_X - w0 + t0,
            h0,
            CN_X - w1 + t1,
            h1,
            CN_X - w1,
            h1,
        );
        quad(
            2,
            s,
            CN_X + w0 - t0,
            h0,
            CN_X + w0,
            h0,
            CN_X + w1,
            h1,
            CN_X + w1 - t1,
            h1,
        );
        if (s === NEON_MAGENTA)
            quad(
                2,
                s,
                CN_X - w0,
                h0,
                CN_X + w0,
                h0,
                CN_X + w0,
                h0 + 1.2,
                CN_X - w0,
                h0 + 1.2,
            );
    }
    // Rogers Centre: podium + elliptical dome
    rect(32, 282, 45, 3, -1);
    for (let i = 0; i < 48; i++) {
        const a = 38 + i * 5,
            b = a + 5;
        quad(3, -1, a, 40, b, 40, b, dome(b), a, dome(a));
        if (neon)
            quad(
                3,
                NEON_MAGENTA,
                a,
                dome(a) - 1.2,
                b,
                dome(b) - 1.2,
                b,
                dome(b),
                a,
                dome(a),
            );
    }
    // quay / shoreline strip
    rect(-500, 1700, 14, 3, -1);
    if (neon) quad(3, NEON_CYAN, -500, 13, 1700, 13, 1700, 14, -500, 14);
    return new Float32Array(layers.flat());
}

export function compile(gl: WebGL2RenderingContext, vs: string, fs: string) {
    const p = gl.createProgram();
    for (const [type, src] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
    ] as const) {
        const s = gl.createShader(type);
        if (!s) throw new Error('createShader failed');
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
            throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
        gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(p) ?? 'link error');
    const u = (n: string) => gl.getUniformLocation(p, n);
    return { p, u };
}
