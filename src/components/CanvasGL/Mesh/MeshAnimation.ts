import {MeshSource} from "./MeshSource";

export interface AnimationState{
    duration: number;
    currentTime: number;
    progress: number;
    type: "linear" | "easeIn" | "easeOut" | "easeInOut";
    loop: boolean;
    play: boolean;
}
export interface AnimationPoss{
    startPosition: {x: number, y: number};
    targetPosition: {x: number, y: number};
}
export interface AnimationRotate{
    startRotation: number;
    targetRotation: number;
}
export interface AnimationScale{
    startScale: {x: number, y: number};
    targetScale: {x: number, y: number};
}
export interface AnimationOrigin{
    startOrigin: {x: number, y: number};
    targetOrigin: {x: number, y: number};
}

export class MeshAnimation{
    private mesh: MeshSource | undefined;
    private glContext: WebGL2RenderingContext | undefined;
    private animationTimeCreation: number = performance.now();
    private animationState: AnimationState | undefined;
    private animationPoss: AnimationPoss | undefined;
    private animationRotate: AnimationRotate | undefined;
    private animationScale: AnimationScale | undefined;
    private animationOrigin: AnimationOrigin | undefined;

    private feedbackBuffer: WebGLBuffer | null;
    private transformFeedback: WebGLTransformFeedback | null;

    constructor({
        mesh = undefined,
        glContext = undefined,
        animationState = undefined,
        animationRotate = undefined,
        animationOrigin = undefined,
        animationPoss = undefined,
        animationScale = undefined,
    }:{
        mesh: MeshSource | undefined;
        glContext: WebGL2RenderingContext | undefined;
        animationState: AnimationState | undefined;
        animationPoss: AnimationPoss | undefined;
        animationRotate: AnimationRotate | undefined;
        animationScale: AnimationScale | undefined;
        animationOrigin: AnimationOrigin | undefined;
    }) {
        if (mesh === undefined) {
            throw new Error("Mesh is undefined");
            return;
        }

        if (animationState === undefined) {
            throw new Error("Animation State is undefined");
            return;
        }
        if (glContext === undefined) {
            throw new Error("GL Context is undefined");
            return;
        }
        this.mesh = mesh;
        this.animationState = animationState;
        this.glContext = glContext;

        if (animationPoss === undefined){
            const poss =  this.mesh?.getPosition();
            this.animationPoss = {
                startPosition: {x: poss?.x!, y: poss?.y!},
                targetPosition: {x: poss?.x!, y: poss?.y!}
            };
        }
        else{
            this.animationPoss = {
                startPosition: animationPoss.startPosition,
                targetPosition: animationPoss.targetPosition
            };
        }

        if (animationRotate === undefined){
            const rotate =  this.mesh?.getRotate();
            this.animationRotate = {
                startRotation: rotate!,
                targetRotation: rotate!
            };
        }
        else{
            this.animationRotate = {
                startRotation: animationRotate.startRotation,
                targetRotation: animationRotate.targetRotation
            };
        }

        if (animationScale === undefined){
            const sc =  this.mesh?.getScale();
            this.animationScale = {
                startScale: {x: sc?.xScale!, y: sc?.yScale!},
                targetScale: {x: sc?.xScale!, y: sc?.yScale!}
            };
        }
        else{
            this.animationScale = {
                startScale: animationScale.startScale,
                targetScale: animationScale.targetScale
            };
        }

        if (animationOrigin === undefined){
            const or =  this.mesh?.getOrigin();
            this.animationOrigin = {
                startOrigin: {x: or?.x!, y: or?.y!},
                targetOrigin: {x: or?.x!, y: or?.y!}
            };
        }
        else{
            this.animationOrigin = {
                startOrigin: animationOrigin.startOrigin,
                targetOrigin: animationOrigin.targetOrigin
            };
        }

        this.feedbackBuffer = this.glContext.createBuffer();
        this.glContext.bindBuffer(this.glContext.ARRAY_BUFFER, this.feedbackBuffer);
        this.glContext.bufferData(this.glContext.ARRAY_BUFFER, 16 * 4,  this.glContext.DYNAMIC_COPY);

        this.transformFeedback = this.glContext.createTransformFeedback();
        this.glContext.bindTransformFeedback(this.glContext.TRANSFORM_FEEDBACK, this.transformFeedback );
        this.glContext.bindBufferBase(this.glContext.TRANSFORM_FEEDBACK_BUFFER, 0, this.feedbackBuffer);
    }

    public tickAnimation(
        glContext: WebGL2RenderingContext,
        glUniforms: Map<string, WebGLUniformLocation | null | undefined>
    ){
        if (!this.glContext){
            throw new Error("GL Contex null");
            return;
        }
        if (!this.animationState?.play) return;

        this.glContext.uniformMatrix4fv(glUniforms.get("animationTransforms")!, false, new Float32Array([
            this.animationPoss?.startPosition.x!,  this.animationPoss?.startPosition.y!, this.animationPoss?.targetPosition.x!, this.animationPoss?.targetPosition.y!,
            this.animationScale?.startScale.x!,  this.animationScale?.startScale.y!, this.animationScale?.targetScale.x!, this.animationScale?.targetScale.y!,
            this.animationOrigin?.startOrigin.x!,  this.animationOrigin?.startOrigin.y!, this.animationOrigin?.targetOrigin.x!, this.animationOrigin?.targetOrigin.y!,
            this.animationRotate?.startRotation!, this.animationRotate?.targetRotation!, 0,0
        ]));

        this.glContext.beginTransformFeedback(this.glContext.POINTS);
    }
}

export default MeshAnimation