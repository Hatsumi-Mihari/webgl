import React from 'react';
import {RootState} from "../../store";
import {useDispatch, useSelector} from "react-redux";
import {addMesh, disposeMesh, toggleStateGlobalRenderLoop} from "./StateGL";

type Props = {

};
const ButtonT = (props: Props) => {
    const dispatch = useDispatch();

    return (
        <>
            <button className={"ButtonT"} onClick={() => {
                const size: string[] | undefined = prompt("Width & height Mesh: ", "32,32")?.split(",");
                const pos: string[] | undefined = prompt("Position x & y & zIndex Mesh: ", "0,0,0")?.split(",");
                const scale:  string[] | undefined = prompt("Scale x & y Mesh: ", "1,1")?.split(",");
                const origin:  string[] | undefined = prompt("Origin x & y Mesh: ", "0,0")?.split(",");
                const rotation: string | null =  prompt("Rotation Mesh: ", "0");
                const color: string[] | undefined = prompt("Color r,g,b,a Mesh: ", "0,0,0,1")?.split(",");

                if (size && pos && rotation && scale && origin && color) {
                    dispatch(addMesh({
                        width: Number(size[0]),
                        height: Number(size[1]),
                        position: {x: Number(pos[0]), y: Number(pos[1])},
                        rotate: Number(rotation),
                        scale: {x: Number(scale[0]), y: Number(scale[1])},
                        originPoint: {x: Number(origin[0]), y: Number(origin[1])},
                        zIndex: Number(pos[2]),
                        color: {r:Number(color[0]), g:Number(color[1]), b:Number(color[2]), a:Number(color[3])},
                        callbackUpdate: null
                    }));
                }
            }}>
                Add Mesh
            </button>
            <button className={"ButtonT"} id={"dispose"}  onClick={() => {
                const id: string | null =  prompt("ID Mesh: ", "0");

                if (id ) {
                    dispatch(disposeMesh(Number(id)));
                }
            }}>
                Delete Mesh
            </button>
        </>
    );
};

export default ButtonT;