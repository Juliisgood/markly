import Navbar from "../Navbar/Navbar"
import './Dashboard.css'
import type { Project } from "../../types/Project"
import { getAllProject, createProject, deleteProject } from "../../Service/ProjectService"
import { useEffect, useState } from "react"
import Card from "./Card/Card"
import { useNavigate } from "react-router"


const Dashboard = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<Project[]>([]);
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    async function loadProjects() {
        try {
            const data = await getAllProject()
            setProjects(data)
        } catch (err) {
            console.error(error + "" + err)
            setError("Failed to load project")
        } finally {
            setLoading(false);
        }

    }

    useEffect(() => {
        loadProjects()
    }, []);

    async function handleCreateProject() {
        try {
            const project = await createProject();
            navigate(`/editor?id=${encodeURIComponent(project.id)}`);
        } catch (err) {
            console.error(error + "" + err)
            setError('Failed to create project.')
        }

    }

    function handleOpenProject(id: string) {
        navigate(`/editor?id=${encodeURIComponent(id)}`);
    }


    async function handleDeleteProject(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        )

        if (!confirmed) return;

        try {
            await deleteProject(id)

            setProjects((previous) =>
                previous.filter((projects) => projects.id !== id)
            )
        } catch (err) {
            console.error('Failed to delete error', err, error)
            alert('Could not delete project.')
        }
    }



    return (
        <div>
            <Navbar onCreateProject={handleCreateProject} />
            {loading && <p>Loading project...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && projects.length === 0 && (
                <div className="Starter">
                    <p >No projects yet. Create your first project.</p>
                     <button onClick={handleCreateProject} >New project</button>
                </div>

            )}

            <div className="Das-Card">
                {projects.map((data) => (
                    <Card onDelete={() => handleDeleteProject(data.id)} key={data.id} project={data} onClick={() => handleOpenProject(data.id)} />
                ))}
            </div>
        </div>

    )
}

export default Dashboard