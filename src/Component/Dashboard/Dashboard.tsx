import Navbar from "../Navbar/Navbar"
import './Dashboard.css'


const Dashboard = () => {
    return (
        <div>
            <Navbar />
            <div className="Dashboard">
                <div className="Dashboard-Card">
                    <h2>Title</h2>
                    <p>Dic</p>
                </div>
            </div>
        </div>

    )
}

export default Dashboard