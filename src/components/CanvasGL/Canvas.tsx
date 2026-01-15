import React, {useRef, useState, useEffect} from 'react';
import {RootState} from "../../store";
import {useDispatch, useSelector} from "react-redux";
import {initGL, updateViewportGL} from "./StateGL";
import CanvasGLRender, {loadShader} from "./CanvasGLRender"


type Props = {

};
const Canvas = (props: Props) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const dispatch = useDispatch();
    const state = useSelector((state: RootState) => state.StoreCanvacGL);

    useEffect(() => {
        const fnInit = async () => {

            const shadersSource = await loadShader();
            dispatch(initGL(new CanvasGLRender(canvasRef.current!, shadersSource, [
                "uColor",
                "uProjection",
                "uTime",
                "modelTransforms",
                "animationTransforms",
                "animationTimeKey",
                "animationFlags"
            ])));
            dispatch(updateViewportGL([window.innerWidth, window.innerHeight]));
        };

        fnInit();
    },[])

    useEffect(() => {
        const fn = () => {
            dispatch(updateViewportGL([window.innerWidth, window.innerHeight]));
        };

        window.addEventListener("resize", fn);

        return () => {
            window.removeEventListener("resize", fn);
        }
    }, [state.glViewPortSize]);

    state.RenderState?.startRenderLoop();


    return (<canvas className={"Canvas"}  ref={canvasRef} />);
};

export default Canvas;