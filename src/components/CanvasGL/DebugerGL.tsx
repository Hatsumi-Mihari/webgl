import React, {useEffect, useState} from 'react';
import {RootState} from "../../store";
import {useDispatch, useSelector} from "react-redux";
import {toggleStateGlobalRenderLoop} from "./StateGL";


type Props = {

};
const DebugerGL = (props: Props) => {
    const stateRender = useSelector((state: RootState) => state.StoreCanvacGL);
    const dispatch = useDispatch();

    const [rednerCanvasWindowDB, setRednerCanvasWindowDB] = useState(() => { return <></>});
    const rednerCanvasWindowDB_Update = () => {
        const objRecord = stateRender.RenderState?.getCanvasStateDabug()?.debug;
        return !stateRender.showCanvasWindowDebug || !objRecord ? (
            <></>
        ) : (
            <>
                <div className="header"><p>GL Info</p></div>
                {Object.entries(objRecord).map(([key, value]) => (
                    <div key={key} className="DebugRow">
                        <div className="DW_Lable">{key}</div>
                        <div className="DW_Data">{String(value)}</div>
                    </div>
                ))}
            </>
        );

    }

    const [RenderLoopStateDB, setRenderLoopStateDB] = useState(() => { return <></>});
    const RenderLoopStateDB_Update = () => {
        const objRecord = stateRender.RenderState?.getRenderLoopStateDebug()?.debug;

        return !stateRender.showRenderLoopDebug || !objRecord ? (
            <></>
        ) : (
            <>
                <div className="header"><p>Render Loop Info</p></div>
                {Object.entries(objRecord).map(([key, value]) => (
                    <div key={key} className="DebugRow">
                        <div className="DW_Lable">{key}</div>
                        <div className="DW_Data">{String(value)}</div>
                    </div>
                ))}
            </>
        );

    }

    useEffect(() => {
        const id = setInterval(() => {
            dispatch(toggleStateGlobalRenderLoop(null));
        }, 250);

        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        setRednerCanvasWindowDB(rednerCanvasWindowDB_Update());
        setRenderLoopStateDB(RenderLoopStateDB_Update());
    }, [stateRender.glGLobalLoopRenderUpdateDebug]);

    return (
        <div className={"DebugWindow"}>
            {rednerCanvasWindowDB}
            {RenderLoopStateDB}
        </div>
    );
};

export default DebugerGL;