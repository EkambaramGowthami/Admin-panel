
import React from "react";
import { BrowserRouter,Routes,Route } from "react-router-dom";
import Signup from "./pages/Signup";
import AssignReport from "./pages/AssignReport";
import LoginScreen from "./pages/login";
import MapDashboard from "./pages/MapDashboard";

export default function App(){
  return(
    <BrowserRouter>
    <Routes>
       <Route path="/" element={<MapDashboard />} />
      <Route path="/signup" element={<Signup/>}/>
      <Route path="/login" element={<LoginScreen />} />
      <Route path="/assign/:category/:id" element={<AssignReport />} />
    </Routes>
    </BrowserRouter>
  )
}