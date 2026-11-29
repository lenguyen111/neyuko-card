export function createLightRays(surface: HTMLCanvasElement, scene: HTMLDivElement) {
    const context = surface.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!context)
        return null;
    const gl = context;
    const shaders: WebGLShader[] = [];
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    try {
        function compile(type: number, source: string) {
            const shader = gl.createShader(type);
            if (!shader)
                throw Error("Shader unavailable");
            shaders.push(shader);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
                throw new Error('Light shader unavailable');
            return shader;
        }
        const vertex = compile(gl.VERTEX_SHADER, `
        attribute vec2 position;
        void main() { gl_Position = vec4(position, 0.0, 1.0); }
      `);
        const fragment = compile(gl.FRAGMENT_SHADER, `
        #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
        #else
        precision mediump float;
        #endif
        uniform vec2 resolution;
        uniform float time;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }
        float noise(vec2 p) {
          vec2 cell = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
                     mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x), f.y);
        }
        void main() {
          vec2 uv = gl_FragCoord.xy / resolution;
          uv.y = 1.0 - uv.y;
          float aspect = resolution.x / resolution.y;
          float source = sin(time * 0.28) * 0.018;
          vec2 p = vec2((uv.x - 0.5) * aspect - source, uv.y + 0.14);
          float angle = atan(p.x, p.y);
          // Move the shafts themselves, rather than just changing the surrounding glow.
          float sweep = sin(time * 0.55) * 0.13 + sin(time * 0.31 + 1.7) * 0.045;
          float movingAngle = angle + sweep + sin(uv.y * 4.0 - time * 0.8) * 0.012;
          float flow = noise(vec2(movingAngle * 6.0 + time * 0.22, time * 0.28));
          float broad = pow(noise(vec2(movingAngle * 10.0 + time * 0.38, time * 0.27)), 2.2);
          float streaks = pow(0.5 + 0.5 * sin(movingAngle * 38.0 + flow * 3.0 - time * 0.3), 7.0);
          float fan = 1.0 - smoothstep(0.3, 1.25, abs(angle));
          float fade = exp(-uv.y * 3.3);
          // Negative time in the vertical coordinate makes the soft light flow downward.
          float haze = noise(vec2(movingAngle * 5.0 + time * 0.1, uv.y * 5.0 - time * 0.65));
          float shimmer = 0.88 + 0.12 * sin(time * 0.9 + movingAngle * 9.0 - uv.y * 4.0);
          float shafts = (broad * 0.68 + streaks * 0.4) * fan * fade * (0.5 + haze * 0.65) * shimmer;
          float bloom = exp(-length(p * vec2(1.4, 1.0)) * 7.0) * 0.5;
          vec3 tint = mix(vec3(0.39, 0.52, 0.83), vec3(0.82, 0.87, 1.0), fade);
          gl_FragColor = vec4(tint * (shafts + bloom), 1.0);
        }
      `);
        program = gl.createProgram();
        if (!program)
            throw Error("Program unavailable");
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error('Light renderer unavailable');
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const size = gl.getUniformLocation(program, 'resolution');
        const clock = gl.getUniformLocation(program, 'time');
        function resize() {
            const scale = innerWidth < 700 ? .55 : .65;
            surface.width = Math.max(1, Math.round(innerWidth * scale));
            surface.height = Math.max(1, Math.round(innerHeight * scale));
            gl.viewport(0, 0, surface.width, surface.height);
            gl.uniform2f(size, surface.width, surface.height);
        }
        function draw(time: number) {
            if (gl.isContextLost())
                return;
            gl.uniform1f(clock, time);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        }
        const onLost = () => {
            scene.classList.remove('rays-ready');
            surface.style.visibility = 'hidden';
        };
        surface.addEventListener('webglcontextlost', onLost);
        scene.classList.add('rays-ready');
        return { resize, draw, dispose: () => { surface.removeEventListener('webglcontextlost', onLost); scene.classList.remove('rays-ready'); gl.deleteBuffer(buffer); gl.deleteProgram(program); shaders.forEach(shader => gl.deleteShader(shader)); } };
    }
    catch (_) {
        if (buffer)
            gl.deleteBuffer(buffer);
        if (program)
            gl.deleteProgram(program);
        shaders.forEach(shader => gl.deleteShader(shader));
        surface.style.display = 'none';
        return null;
    }
}
