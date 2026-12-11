import { Routes, Route } from "react-router";

import Editor from "./Component/Editor/Editor";
import Dashboard from "./Component/Dashboard/Dashboard";

function AppRoute() {
    return (
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/editor" element={<Editor />} />
        </Routes>
    );
}

export default AppRoute;