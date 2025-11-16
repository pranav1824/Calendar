import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import React from "react";
import { CalendarApp } from "./CalendarApp";



const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100">
      <CalendarApp />
    </div>
  );
};

export default App;
