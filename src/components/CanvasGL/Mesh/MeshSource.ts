
import {Mesh} from "./Mesh";
import {IMeshBase, makeSquarePixel, MeshBase} from "./MeshBase";
import {MeshAnimation} from "./MeshAnimation";

function isRGBA(obj: any): obj is {r: number, g: number, b: number, a: number} {
    return obj && typeof obj.r === "number" && typeof obj.g === "number"
        && typeof obj.b === "number" && typeof obj.a === "number";
}
export class MeshSource implements IMeshBase{
    private MeshBase: MeshBase | undefined;
    private MeshAnimation: MeshAnimation | undefined;
    private ColorMesh: {r: number, g: number, b: number, a: number} | undefined;

    private glContext?: WebGL2RenderingContext | null | undefined;
    private vbo?: WebGLBuffer | null; // vertex buffer object
    private ibo?: WebGLBuffer | null; // index buffer object
    private vao?: WebGLVertexArrayObject | null; // vertex array object
    private fbo?: WebGLBuffer | null; // frame buffer object
    private tboIN?: WebGLTexture | null; // texture buffer object Input
    private flagStaticObj: boolean = true;
    private callbackUpdate?: ((mesh: MeshSource) => void) | null;

    constructor({
                    glContext = null,
                    glAttribVertexArr = null,
                    meshBase = undefined,
                    meshDataVertex = null,
                    baseColorMesh = undefined,
                    flagStaticObj = true,
                    callbackUpdate = (mesh: MeshSource) => {},
                }: {
                    glContext: WebGL2RenderingContext | null | undefined;
                    glAttribVertexArr: Map<string, number> | null;
                    meshBase: MeshBase | undefined;
                    meshDataVertex: {
                        vertex: Float32Array; // vbo data
                        indices: Uint16Array; // ibo data
                    } | null;
                    baseColorMesh: {r: number, g: number, b: number, a: number} | undefined;
                    flagStaticObj: boolean;
                    callbackUpdate?: ((mesh: MeshSource) => void) | null;
    })
    {
        if (!glContext){
            console.error("Undefined WebGL context for object id: " +  meshBase?.getIdMesh());
            return;
        }
        if(!meshBase){
            console.error("Undefined MeshBase");
            return;
        }

        this.glContext = glContext;
        this.MeshBase = meshBase;

        const mds = this.MeshBase?.getSizeMesh(); // Mesh Data Size
        const mdp= this.MeshBase?.getPosition(); // Mesh Data Position
        const tempMakeMash = makeSquarePixel(mds?.width, mds?.height, mdp?.z);

        this.vao = this.glContext.createVertexArray();
        this.glContext.bindVertexArray(this.vao);

        // === VERTEX BUFFER ===
        this.vbo = this.glContext.createBuffer();
        this.glContext.bindBuffer(this.glContext.ARRAY_BUFFER, this.vbo);
        this.glContext.bufferData(this.glContext.ARRAY_BUFFER, tempMakeMash.vertex, this.glContext.DYNAMIC_DRAW);
        this.glContext.enableVertexAttribArray(glAttribVertexArr?.get("aPosition")!);
        this.glContext.vertexAttribPointer(glAttribVertexArr?.get("aPosition")!, 3, this.glContext.FLOAT, false, 0, 0);

        // === INDEX BUFFER ===
        this.ibo = this.glContext.createBuffer();
        this.glContext.bindBuffer(this.glContext.ELEMENT_ARRAY_BUFFER, this.ibo);
        this.glContext.bufferData(this.glContext.ELEMENT_ARRAY_BUFFER, tempMakeMash.indices, this.glContext.STATIC_DRAW);

        // === Unbind VAO ===
        this.glContext.bindVertexArray(null);

        if (isRGBA(baseColorMesh)){
            this.ColorMesh = baseColorMesh;
        }

        this.flagStaticObj = flagStaticObj;

        this.callbackUpdate = callbackUpdate ? callbackUpdate : null;
        if (this.callbackUpdate === null){
            this.flagStaticObj = false;
        }

        this.glContext.bindVertexArray(null);
    }

    public getIdMesh(): number | undefined{
        return this.MeshBase?.getIdMesh();
    }

    public getPosition(getMatric: boolean = false): {x: number, y: number, z: number} | undefined{
        return this.MeshBase?.getPosition()
    }
    public setPosition(poss: {x: number, y: number, z: number}): void{
        this.MeshBase?.setPosition(poss);
    }


    public getRotate(getMatric: boolean = false): number | undefined{
        return this.MeshBase?.getRotate() as number;
    }
    public setRotate(rotateDegrees: number): void{
        if (this.MeshBase !== undefined){
            this.MeshBase.setRotate(rotateDegrees);
        }

    }


    public getScale(getMatric: boolean = false): {xScale: number, yScale: number} | undefined {
        return this.MeshBase?.getScale();
    }
    public setScale(sc: {xScale: number, yScale: number}): void{
        if (sc.xScale <= 0 || sc.yScale <= 0) sc = {xScale: 1, yScale: 1};
        if (sc.xScale <= 0 && sc.yScale <= 0) sc = {xScale: 1, yScale: 1};

        this.MeshBase?.setScale(sc);
    }


    public getOrigin(getMatric: boolean = false): {x: number, y: number} | undefined{
        return this.MeshBase?.getOrigin();
    }
    public setOrigin(origin: {x: number, y: number}): void{
        this.MeshBase?.setOrigin(origin);
    }

    public getSizeMesh(): {width: number, height: number} | undefined{
        if (this.MeshBase === undefined) return undefined;
        return this.MeshBase?.getSizeMesh();
    }
    public setSizeMesh(size: {width: number, height: number}): void {
        if (size.width <= 0) size.width = 1;
        if (size.height <= 0) size.height = 1;
        this.MeshBase?.setSizeMesh(size);

        if (this.flagStaticObj && this.MeshBase !== undefined){
            const tempGetOBJ = this.MeshBase?.getSizeMesh();
            const getPossOBJ = this.MeshBase?.getPosition();

            const tempMakeMash = makeSquarePixel(tempGetOBJ.width, tempGetOBJ.height, getPossOBJ.z);
            this.glContext?.bindBuffer(this.glContext?.ARRAY_BUFFER, this.vbo!);
            this.glContext?.bufferSubData(this.glContext?.ARRAY_BUFFER, 0, tempMakeMash.vertex);
        }
    }

    public setCallbackUpdate(callbackUpdate: ((mesh: MeshSource) => void) | null): void{
        if (callbackUpdate) this.callbackUpdate = callbackUpdate;
    }
    public useCallbackUpdate(){
        if (this.callbackUpdate) this.callbackUpdate(this);
    }

    public draw(
        glUniforms: Map<string, WebGLUniformLocation | null | undefined>)
    {


        if (this.callbackUpdate){
            this.callbackUpdate(this);
        }
        this.glContext?.uniform4fv(glUniforms.get("uColor")!, [this.ColorMesh?.r!, this.ColorMesh?.g!, this.ColorMesh?.b!, this.ColorMesh?.a!]);
        const pos =  this.MeshBase?.getPosition();
        const sc = this.MeshBase?.getScale();
        const or = this.MeshBase?.getOrigin();
        this.glContext?.uniformMatrix2x4fv(glUniforms.get("modelTransforms")!, false, new Float32Array(
            [
                pos?.x as number, pos?.y as number, pos?.z as number, this.MeshBase?.getRotate() as number,
                sc?.xScale as number, sc?.yScale as number, or?.x as number, or?.y as number
            ]
        ));
        this.glContext?.bindVertexArray(this.vao!);
        this.glContext?.drawElements(this.glContext.TRIANGLES, 6,  this.glContext.UNSIGNED_SHORT, 0);
    }

    public disposeMesh() : void{
        this.MeshBase?.disposeMesh();
        this.MeshBase = undefined;
        delete this.callbackUpdate;

        [this.vbo, this.ibo, this.fbo, this.tboIN].forEach(buf => {
            if (buf) {
                this.glContext?.deleteBuffer(buf);
                buf = null;
            }
        });

        this.glContext = null;
    }

    public debugGetObjBaseMesh(): MeshBase | undefined{
        return this.MeshBase;
    }
};