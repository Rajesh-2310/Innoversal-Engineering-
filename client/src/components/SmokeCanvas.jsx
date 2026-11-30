import { useEffect, useRef } from 'react';

export default function SmokeCanvas({ imageUrl }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
        if (!gl) {
            console.warn('WebGL not supported.');
            return;
        }

        // Vertex Shader
        const vsSource = `
            attribute vec2 position;
            varying vec2 v_texCoord;
            void main() {
                v_texCoord = position * 0.5 + 0.5; // map from [-1,1] to [0,1]
                gl_Position = vec4(position, 0.0, 1.0);
            }
        `;

        // Fragment Shader (Warped background texture + dynamic volumetric fBm smoke overlay)
        const fsSource = `
            precision mediump float;
            uniform vec2 u_resolution;
            uniform float u_time;
            uniform sampler2D u_texture;
            uniform bool u_useTexture;
            varying vec2 v_texCoord;

            float random(in vec2 st) {
                return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
            }

            float noise(in vec2 st) {
                vec2 i = floor(st);
                vec2 f = fract(st);

                float a = random(i);
                float b = random(i + vec2(1.0, 0.0));
                float c = random(i + vec2(0.0, 1.0));
                float d = random(i + vec2(1.0, 1.0));

                vec2 u = f * f * (3.0 - 2.0 * f);

                return mix(a, b, u.x) +
                        (c - a) * u.y * (1.0 - u.x) +
                        (d - b) * u.x * u.y;
            }

            #define OCTAVES 5
            float fbm(in vec2 st) {
                float value = 0.0;
                float amplitude = 0.5;
                vec2 shift = vec2(100.0);
                mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
                for (int i = 0; i < OCTAVES; i++) {
                    value += amplitude * noise(st);
                    st = rot * st * 2.0 + shift;
                    amplitude *= 0.5;
                }
                return value;
            }

            void main() {
                vec2 st = gl_FragCoord.xy / u_resolution.xy;
                
                // Slow drift offset for coordinates
                vec2 scroll = vec2(0.02 * u_time, -0.04 * u_time);
                vec2 p = st * 3.2 + scroll;

                // Domain warping displacement
                vec2 q = vec2(0.0);
                q.x = fbm(p + vec2(0.0));
                q.y = fbm(p + vec2(1.0));

                vec2 r = vec2(0.0);
                r.x = fbm(p + 1.0 * q + vec2(1.7, 9.2) + 0.06 * u_time);
                r.y = fbm(p + 1.0 * q + vec2(8.3, 2.8) + 0.04 * u_time);

                float f = fbm(p + r);

                // Modulate warp intensity to make background image ripple/flow organically
                vec2 warpOffset = r * 0.05;

                // Output container
                vec3 finalColor;
                float finalAlpha;

                if (u_useTexture) {
                    // Sample image with warped coordinate lookup
                    vec2 lookupCoord = vec2(v_texCoord.x, 1.0 - v_texCoord.y) + warpOffset;
                    vec4 texColor = texture2D(u_texture, lookupCoord);

                    // Add a dynamic dark-purple smoky volumetric overlay
                    vec3 glowColor = vec3(0.22, 0.18, 0.35); // soft purple smoke highlight
                    float glowIntensity = clamp(f * 1.3 - 0.25, 0.0, 1.0) * 0.28;

                    // Blend texture and smoke glow
                    finalColor = mix(texColor.rgb, glowColor, glowIntensity);
                    
                    // We multiply opacity to fit hero image blend layout
                    finalAlpha = texColor.a * 0.65;
                } else {
                    // Procedural volumetric fallback
                    vec3 smokeColor = mix(
                        vec3(0.12, 0.14, 0.22), // cool base blue
                        vec3(0.75, 0.78, 0.85), // light silver/white clouds
                        clamp(f * 1.5, 0.0, 1.0)
                    );
                    
                    smokeColor = mix(
                        smokeColor,
                        vec3(0.40, 0.30, 0.60), // purple highlight
                        clamp(length(q), 0.0, 1.0)
                    );

                    float centerFade = 1.0 - smoothstep(0.0, 0.95, distance(st, vec2(0.5)));
                    finalColor = smokeColor;
                    finalAlpha = clamp(f * 2.0 - 0.15, 0.0, 1.0) * 0.38 * centerFade;
                }

                gl_FragColor = vec4(finalColor * finalAlpha, finalAlpha);
            }
        `;

        // Shader setup
        const createShader = (gl, type, source) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                console.error(gl.getShaderInfoLog(shader));
                gl.deleteShader(shader);
                return null;
            }
            return shader;
        };

        const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
        const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
        if (!vertexShader || !fragmentShader) return;

        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error(gl.getProgramInfoLog(program));
            return;
        }

        gl.useProgram(program);

        // Quad Geometry
        const positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
            -1.0, -1.0,
             1.0, -1.0,
            -1.0,  1.0,
            -1.0,  1.0,
             1.0, -1.0,
             1.0,  1.0,
        ]), gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(program, 'position');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
        const timeLocation = gl.getUniformLocation(program, 'u_time');
        const textureLocation = gl.getUniformLocation(program, 'u_texture');
        const useTextureLocation = gl.getUniformLocation(program, 'u_useTexture');

        // Texture Setup
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        
        // Default 1x1 empty pixel while loading
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        let imageLoaded = false;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            imageLoaded = true;
        };
        img.src = imageUrl || '/hero_bg_smoke.png';

        let animationFrameId;
        const resizeCanvas = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const width = canvas.parentElement.clientWidth;
            const height = canvas.parentElement.clientHeight;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            gl.viewport(0, 0, canvas.width, canvas.height);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const startTime = performance.now();
        const render = () => {
            const time = (performance.now() - startTime) * 0.001;

            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);

            gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
            gl.uniform1f(timeLocation, time);

            // Bind texture & toggle flag
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.uniform1i(textureLocation, 0);
            gl.uniform1i(useTextureLocation, imageLoaded ? 1 : 0);

            gl.drawArrays(gl.TRIANGLES, 0, 6);
            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
            gl.deleteProgram(program);
            gl.deleteShader(vertexShader);
            gl.deleteShader(fragmentShader);
            gl.deleteBuffer(positionBuffer);
            gl.deleteTexture(texture);
        };
    }, [imageUrl]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 1,
            }}
        />
    );
}
