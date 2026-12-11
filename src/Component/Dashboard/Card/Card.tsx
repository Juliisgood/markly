import type { Project } from "../../../types/Project"


interface Props {
    project: Project;
    onClick: () => void;
}

const Card = ({project, onClick}: Props) => {
    return (
        <div className="Card" >
                <button className="Card-Child" onClick={onClick}>
                    <p>{project.title}</p>
                    <p>{project.content.slice(0, 90) || "Empty Project"}</p>
                    <p>Last Updated {new Date(project.updatedAt).toLocaleDateString()}</p>
                </button>
        </div>
    )
}

export default Card