import type { Project } from "../../../types/Project"
import './Card.css'

interface Props {
    project: Project;
    onClick: () => void;
    onDelete:  () => void;
}

const Card = ({ project, onClick, onDelete }: Props) => {


    const title = project.title.length > 25 ? project.title.slice(0,25) + '...' : project.title
    const description = project.content.length > 30 ? project.content.slice(0,30) + "..." : project.content || "Empty project"

    return (

        <button className="Card" onClick={onClick}>
            <div>
                <h3>{title}</h3>
                <p>{description}</p>
            </div>
            <div className="Card-Bottom">
                <p>Last Updated {new Date(project.updatedAt).toLocaleDateString()}</p>
                <button onClick={onDelete}>Delete</button>
                
            </div>
        </button>

    )
}

export default Card