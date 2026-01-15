import React, {useState} from 'react';
import './App.css';
import { Provider } from "react-redux";
import { store } from "./store";
import Canvas from "./components/CanvasGL/Canvas";
import DebugerGL from "./components/CanvasGL/DebugerGL";
import ButtonT from "./components/CanvasGL/button_T";

function App() {
  return (
      <Provider store={store}>
        <div className="App">
            <style>
                @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&display=swap');
            </style>
            <Canvas />
            <DebugerGL />
            <ButtonT />
        </div>
      </Provider>
  );
}

export default App;
