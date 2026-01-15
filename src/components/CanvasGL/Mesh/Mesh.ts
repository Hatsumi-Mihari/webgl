import {MeshBase} from "./MeshBase"
import {MeshSource} from "./MeshSource";
export class Mesh {
    private MeshSource?: MeshSource;

    constructor(MeshSource: MeshSource) {
        this.MeshSource = MeshSource;
    }

    public renderMesh(
        glUniforms: Map<string, WebGLUniformLocation | null | undefined>)
    {
        this.MeshSource?.draw(glUniforms);
    }
    public disposeMesh(){
        this.MeshSource?.disposeMesh()
    }

    public debugGetObjBaseMesh(): MeshBase | undefined{
        return this.MeshSource?.debugGetObjBaseMesh();
    }
}