import type { Project } from "../../../types/Project"
import './Card.css'

interface Props {
    project: Project;
    onClick: () => void;
}

const Card = ({ project, onClick }: Props) => {
    return (

        <button className="Card" onClick={onClick}>
            <div>
                <h3>{project.title}</h3>
                <p>{project.content.slice(0, 90) || "Empty Project"}</p>
            </div>
            <p>Last Updated {new Date(project.updatedAt).toLocaleDateString()}</p>
        </button>

    )
}

export default Card