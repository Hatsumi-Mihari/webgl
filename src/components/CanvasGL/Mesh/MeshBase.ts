
export function makeSquarePixel(width: number, height: number, zIndex: number = 0): {vertex: Float32Array, indices: Uint16Array} {
    const halfW = width / 2;
    const halfH = height / 2;

    const vertex = new Float32Array([
        -halfW,  halfH, zIndex,  // top-left
        halfW,  halfH, zIndex,  // top-right
        -halfW, -halfH, zIndex,  // bottom-left
        halfW, -halfH, zIndex   // bottom-right
    ]);

    const indices = new Uint16Array([
        0, 1, 2,
        2, 1, 3
    ]);

    return {vertex, indices};
}
export interface IMeshBase{
    getIdMesh(): number | undefined;

    getPosition(getMatric: boolean): {x: number, y: number, z: number} | Float32Array | undefined;
    setPosition(poss: {x: number, y: number, z: number}): void;

    getRotate(getMatric: boolean):  number | Float32Array | undefined | null;
    setRotate(rotateDegrees: number): void;

    getScale(getMatric: boolean): {xScale: number, yScale: number} | Float32Array | undefined;
    setScale(sc: {xScale: number, yScale: number}): void;

    getScale(getMatric: boolean): {xScale: number, yScale: number} | Float32Array | undefined;
    setScale(sc: {xScale: number, yScale: number}): void;

    getOrigin(getMatric: boolean): {x: number, y: number} | Float32Array | undefined;
    setOrigin(origin: {x: number, y: number}): void;

    getSizeMesh(getMatric: boolean): {width: number, height: number} | Float32Array | undefined;
    setSizeMesh(size: {width: number, height: number}): void;

    disposeMesh(): void;
}
export class MeshBase implements IMeshBase{
    private idMesh: number = 0;

    protected width: number = 32 ;
    protected height: number = 32;

    protected position: [number, number, number] = [0,0,0];
    protected rotate: number = 0;
    protected scale: [number, number] = [1,1];
    protected originPoint: [number, number] = [0,0];

    constructor({
                    idMesh = 0,
                    width = 32,
                    height = 32,
                    position = [0,0,0],
                    rotate = 0,
                    scale = [1,1],
                    originPoint = [0,0],
                }:{
        idMesh: number;
        width: number;
        height: number;
        position: [number, number, number];
        rotate: number;
        scale: [number, number];
        originPoint: [number, number];
    })
    {
        this.idMesh = idMesh;
        this.width = width;
        this.height = height;
        this.position = position;
        this.rotate = rotate;
        this.scale = scale;
        this.originPoint = originPoint;
    }

    public getIdMesh(): number{
        return this.idMesh;
    }

    public getPosition(): {x: number, y: number, z: number} {
        return {x: this.position[0], y: this.position[1], z: this.position[2]};
    }
    public setPosition(poss: {x: number, y: number, z: number}): void{
        this.position = [poss.x, poss.y, poss.z];
    }


    public getRotate(): number {
        return this.rotate;
    }
    public setRotate(rotateDegrees: number): void{
        if (rotateDegrees > 360) this.rotate = 0;
        if (rotateDegrees < 0) this.rotate = rotateDegrees * -1.0;
        else this.rotate = rotateDegrees;
    }


    public getScale(): {xScale: number, yScale: number} {
        return {xScale: this.scale[0], yScale: this.scale[1]};
    }
    public setScale(sc: {xScale: number, yScale: number}): void{
        if (sc.xScale <= 0 || sc.yScale <= 0) sc = {xScale: 1, yScale: 1};
        if (sc.xScale <= 0 && sc.yScale <= 0) sc = {xScale: 1, yScale: 1};
        this.scale = [sc.xScale, sc.yScale];
    }


    public getOrigin(): {x: number, y: number} {
        return {x: this.originPoint[0], y: this.originPoint[1]};
    }
    public setOrigin(origin: {x: number, y: number}): void{
        this.originPoint = [origin.x, origin.y];
    }


    public getSizeMesh(): {width: number, height: number}{
        return {width: this.width, height: this.height};
    }
    public setSizeMesh(size: {width: number, height: number}): void {
        if (size.width <= 0) size.width = 1;
        if (size.height <= 0) size.height = 1;
        this.width = size.width;
        this.height = size.height;
    }

    public disposeMesh(): void{
        this.position = [0,0,0];
        this.idMesh = -1;
        this.scale = [0,0];
        this.originPoint = [0,0];
    }
};