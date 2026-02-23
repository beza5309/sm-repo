import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

const Navbar = () => {
    const { currentUser, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-logo">
                <span className="logo-icon">✦</span> SocialFlow
            </Link>

            <div className="navbar-links">
                {currentUser ? (
                    <>
                        <Link to="/" className="nav-link">Home</Link>
                        <Link to="/users" className="nav-link">Explore</Link>
                        <Link to={`/profile/${currentUser._id}`} className="nav-avatar-link">
                            <img
                                src={currentUser.profilePhoto}
                                alt={currentUser.fullName}
                                className="nav-avatar"
                            />
                            <span>{currentUser.fullName}</span>
                        </Link>
                        <button onClick={handleLogout} className="btn btn-ghost">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-ghost">Login</Link>
                        <Link to="/register" className="btn btn-primary">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    )
}

export default Navbar
