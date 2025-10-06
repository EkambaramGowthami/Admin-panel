
import React from "react";
import { BrowserRouter,Routes,Route } from "react-router-dom";
import Signup from "./pages/Signup";
import ReportPage from "./pages/ReportPage";
import AssignReport from "./pages/AssignReport";
export default function App(){
  return(
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<ReportPage/>}/>
      <Route path="/signup" element={<Signup/>}/>
      <Route path="/assign/:category/:id" element={<AssignReport />} />
    </Routes>
    </BrowserRouter>
  )
}