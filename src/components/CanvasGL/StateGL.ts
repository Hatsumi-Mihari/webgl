import {createSlice, PayloadAction, WritableDraft} from "@reduxjs/toolkit";
import CanvasGLRender from "./CanvasGLRender"
import {MeshSource} from "./Mesh/MeshSource";

interface  StateGL{
    RenderState: CanvasGLRender | null;
    glViewPortSize: [number, number];
    glGLobalLoopRenderUpdateDebug: boolean;

    showDebugWindow: boolean;
    showCanvasWindowDebug: boolean;
    showRenderLoopDebug: boolean;
}

export interface IMesh{
    width: number,
    height: number,
    position: {x: number, y:number},
    rotate: number,
    scale: {x: number, y: number},
    originPoint: {x: number, y: number},
    zIndex: number,
    color: {r: number, g: number, b: number, a: number},
    callbackUpdate: ((mesh: MeshSource) => void) | null
};

const initialState: StateGL = {
    RenderState: null,
    glViewPortSize: [ window.innerWidth,window.innerHeight],
    glGLobalLoopRenderUpdateDebug: false,

    showDebugWindow: true,
    showCanvasWindowDebug: true,
    showRenderLoopDebug: true,
}

const StateGL = createSlice({
    name: "StateGL",
    initialState,
    reducers: {
        initGL(state: WritableDraft<StateGL>, action: PayloadAction<CanvasGLRender> ){
            state.RenderState = action.payload;
        },

        updateViewportGL (state: WritableDraft<StateGL> , action: PayloadAction<[number, number]> ){
            state.RenderState?.setWindowSize(action.payload[0], action.payload[1]);
            state.glViewPortSize = action.payload;
        },

        toggleStateGlobalRenderLoop(state: WritableDraft<StateGL>, action: PayloadAction<null>){
            state.glGLobalLoopRenderUpdateDebug = !state.glGLobalLoopRenderUpdateDebug;
        },

        addMesh(state: WritableDraft<StateGL>, action: PayloadAction<IMesh>){
            state.RenderState?.addMesh(action.payload);
        },

        disposeMesh(state: WritableDraft<StateGL>, action: PayloadAction<number>){
            state.RenderState?.disposeMesh(action.payload);
        }
    }
})

export default StateGL.reducer;
export const { initGL, updateViewportGL, toggleStateGlobalRenderLoop, addMesh, disposeMesh} = StateGL.actions;