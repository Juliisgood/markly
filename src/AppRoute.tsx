import {  Routes, Route } from "react-router";
// import Editor from './Component/Editor/Editor'
import Dashboard from "./Component/Dashboard/Dashboard";

function AppRoute() {
  return (
    <>
      

        <Routes>
          <Route path="/" Component={Dashboard} />
          {/* <Route path="/editor" Component={Editor}/> */}
        </Routes>
     
    </>
  )
}

export default AppRoute
