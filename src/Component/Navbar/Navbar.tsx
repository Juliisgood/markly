import './Navbar.css'


interface Props {
    onCreateProject: () => void;
}

const Navbar = ({onCreateProject} : Props) => {

    return (
        <div className="Navbar">
            <div className="Navbar-Logo">
                <h1>Markly</h1>
            </div>
            <div className="Navbar-Links" >
                <button onClick={onCreateProject} >New project</button>
            </div>
        </div>
    )
}

export default Navbar