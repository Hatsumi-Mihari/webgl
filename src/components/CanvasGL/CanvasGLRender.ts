import VertMainShader from "./shaders/mainVert.glsl"
import FragMainShader from "./shaders/mainFrag.glsl"
import {Mesh} from "./Mesh/Mesh";
import {MeshBase} from "./Mesh/MeshBase";
import {MeshSource} from "./Mesh/MeshSource";
import {orthoPixel} from "./Mesh/Matrix";
import {IMesh} from "./StateGL";

function createShader (type: number, contextRender: WebGLRenderingContext, source: string){
    const shader =contextRender.createShader(type);
    if (!shader) throw new Error("Shader Error");

    contextRender.shaderSource(shader, source);
    contextRender.compileShader(shader);
    if (!contextRender.getShaderParameter(shader, contextRender.COMPILE_STATUS)) {
        const log = contextRender.getShaderInfoLog(shader);
        console.error("Shader source:\n", source);
        console.error("Shader compile error:\n", log);
        throw new Error("Shader Error");
    }
    return shader;
}
export async function loadShader(): Promise<[string, string]> {
    const shadervert = await fetch(VertMainShader);
    const shaderfrag = await fetch(FragMainShader);

    const shaders: [string, string] = [
        await shadervert.text(),
        await shaderfrag.text()
    ];

    return shaders;
}
class CanvasGLRender{
    private canvasRef?: HTMLCanvasElement | null | undefined;
    private gl?: WebGL2RenderingContext | null;
    private glProgram: WebGLProgram = WebGLProgram;

    private uProjection: Float32Array | undefined;

    private glAttribVertexArr: Map<string, number> = new Map();
    private varyings: string[] = ["animationTransformsOut"];

    private glUniforms: Map<string, WebGLUniformLocation | null | undefined> = new Map();

    private meshMap: Map<number, Mesh> = new Map();


    private lastMeshID: number = 0;
    private lastMeshInstanceID: number = 0;

    private delayRender: number = 0.0;
    private lastTimeUpdated: number = 0.0;
    private lockFPS: number = 120;
    private frameDurationLock: number = 1000 / this.lockFPS;
    private framesRendered: number = 0;
    private renderLoopID: number = 0;


    constructor();
    constructor(
        canvasRef?: HTMLCanvasElement | null | undefined,
        shadersSource?: [string, string] | null,
        unifoms?: string[] | null
    );

    constructor(
        canvasRef?: HTMLCanvasElement | null | undefined,
        shadersSource?: [string, string] | null,
        unifoms?: string[] | null
    ){
        if (!canvasRef) {
            throw new Error("Canvas Ref HTML is NULL or Undefined");
        }
        this.canvasRef = canvasRef;

        this.gl = this.canvasRef.getContext("webgl2") as WebGL2RenderingContext;

        if (!this.gl) throw new Error("WebGL 2 not supported");


        if (this.canvasRef){
            this.canvasRef.width = window.innerWidth;
            this.canvasRef.height = window.innerHeight;
        }

        if (!shadersSource) throw new Error("Shader sources not found");

        const shaders = [
            createShader(this.gl.VERTEX_SHADER, this.gl, shadersSource[0]),
            createShader(this.gl.FRAGMENT_SHADER, this.gl, shadersSource[1])
        ];

        this.glProgram = this.gl.createProgram()!;

        if (!this.glProgram) throw new Error("Shader program not implement");

        shaders.forEach((s) => {
            this.gl?.attachShader(this.glProgram, s);
        });
        this.gl?.transformFeedbackVaryings(this.glProgram, this.varyings, this.gl?.INTERLEAVED_ATTRIBS);

        this.gl.linkProgram(this.glProgram);
        if (!this.gl.getProgramParameter(this.glProgram, this.gl.LINK_STATUS)) {
            throw new Error("Program not implemented");
        }

        this.uProjection = orthoPixel(window.innerWidth, window.innerHeight);
        this.gl.clearColor( 0, 0, 0, 1);
        this.gl.viewport(0, 0, window.innerWidth, window.innerHeight);
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_COLOR, this.gl.ONE_MINUS_SRC_ALPHA);

        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.depthFunc(this.gl.LESS);

        this.gl?.clear(this.gl?.COLOR_BUFFER_BIT | this.gl?.DEPTH_BUFFER_BIT);
        this.gl?.useProgram(this.glProgram);

        this.glAttribVertexArr.set("aPosition", 0);
        this.glAttribVertexArr.set("fragColor", 0);

        if (unifoms){
            unifoms.forEach(uniform => {
                const loc = this.gl?.getUniformLocation(this.glProgram!, uniform);
                this.glUniforms.set(uniform, loc);
            })
        }

    }

    public setWindowSize(width: number, height: number): void {
        if (this.gl && this.canvasRef) {
            this.canvasRef.width = width;
            this.canvasRef.height = height;
            this.uProjection = orthoPixel(width, height);
            this.gl.viewport(0, 0, width, height);
        }
    }

    public addMesh(Imesh: IMesh): void{

        const meshBase: MeshBase = new MeshBase({
            idMesh: this.lastMeshID,
            width: Imesh.width,
            height: Imesh.height,
            position: [Imesh.position.x, Imesh.position.y, Imesh.zIndex],
            rotate: Imesh.rotate,
            scale: [Imesh.scale.x, Imesh.scale.y],
            originPoint: [Imesh.originPoint.x, Imesh.originPoint.y]
        });
        const meshSource: MeshSource = new MeshSource({
            glContext: this.gl,
            glAttribVertexArr: this.glAttribVertexArr,
            meshBase: meshBase,
            baseColorMesh: Imesh.color,
            callbackUpdate: Imesh.callbackUpdate,
            meshDataVertex: null,
            flagStaticObj: true
        });
        this.meshMap.set(this.lastMeshID, new Mesh(meshSource));
        this.lastMeshID++;
    }

    public disposeMesh(index: number){
        this.meshMap.get(index)?.disposeMesh();
        this.meshMap.delete(index);
    }
    public startRenderLoop(){
        const loop = (time: number) => {
            this.delayRender = time - this.lastTimeUpdated;
            if (this.delayRender >= this.frameDurationLock) {
                this.gl?.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
                this.gl?.useProgram(this.glProgram);
                if (!(this.uProjection instanceof Float32Array) || this.uProjection.length !== 16) {
                    console.warn("uProjection is invalid", this.uProjection);
                }

                if (this.glUniforms.get("uProjection")! && this.uProjection instanceof Float32Array && this.uProjection.length === 16) {
                    this.gl?.uniformMatrix4fv(this.glUniforms.get("uProjection")!, false, this.uProjection);
                }


                this.meshMap.forEach(mesh => mesh.renderMesh(this.glUniforms));

                this.lastTimeUpdated = time;
                this.framesRendered += 1;
            }
            this.renderLoopID = requestAnimationFrame(loop);
        }
        this.renderLoopID = requestAnimationFrame(loop);
    }

    public getCanvasStateDabug(): { debug: Record<string, any> } {
        const debugVendor = this.gl?.getExtension("WEBGL_debug_renderer_info");
        let vendorGPU: string | null = null;
        let colorClear = this.gl?.getParameter(this.gl.COLOR_CLEAR_VALUE) as Float32Array;
        let stringOutColorClear: string = "r: " + colorClear[0].toFixed(2) + " | g: " + colorClear[1].toFixed(2)  + " | b: " + colorClear[2].toFixed(2) + " | a: " + colorClear[3].toFixed(2);

        if (debugVendor && this.gl) {
            vendorGPU = this.gl.getParameter(debugVendor.UNMASKED_RENDERER_WEBGL)?.toString() ?? null;
        }
        return {
            debug: {
                WebGL_ver: this.gl?.getParameter(this.gl?.VERSION),
                //Vendor_GPU: vendorGPU,
                GL_Viewport: (this.canvasRef?.width + "x" + this.canvasRef?.height),
                Color_clear: stringOutColorClear
            },
        };
    }
    public getRenderLoopStateDebug() : {debug: Record<string, any>} {
        const serializedUniforms = Array.from(this.glUniforms.entries())
            .map(([name, location]) => `${name}: ${!!location}`)
            .join("\n");
        const serializedAttribs = Array.from(this.glAttribVertexArr.entries())
            .map(([name, location]) => `${name}: ${location}`)
            .join("\n");
        const serializedMeshList = Array.from(this.meshMap.entries())
            .map(([name, location]) => {
                return `${name}: ${JSON.stringify(location.debugGetObjBaseMesh())}`;
            })
            .join("\n");
        return {
            debug: {
                delayRender: this.delayRender,
                lastTimeUpdated: this.lastTimeUpdated,
                frameDurationLock: (this.frameDurationLock.toFixed(1) + " ms / " + this.lockFPS + " FPS"),
                renderLoopID: this.renderLoopID,
                framesRendered: this.framesRendered,
                vertShaderAttribs: serializedAttribs,
                uniformsShader: serializedUniforms,
                lastMeshID: this.lastMeshID,
                totelMeshs: this.meshMap.size,
                listMesh: serializedMeshList,
            }
        }
    }

}

export default CanvasGLRender