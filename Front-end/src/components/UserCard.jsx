import { Link } from 'react-router-dom'
import './UserCard.css'

const UserCard = ({ user }) => {
    return (
        <Link to={`/profile/${user._id}`} className="user-card">
            <img src={user.profilePhoto} alt={user.fullName} className="user-card-avatar" />
            <div className="user-card-info">
                <h4 className="user-card-name">{user.fullName}</h4>
                <p className="user-card-bio">{user.bio}</p>
                <div className="user-card-stats">
                    <span>{user.followers?.length || 0} followers</span>
                    <span>{user.following?.length || 0} following</span>
                </div>
            </div>
        </Link>
    )
}

export default UserCard
