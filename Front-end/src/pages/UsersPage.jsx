import { useEffect, useState } from 'react'
import { getUsers } from '../api/userAPI'
import UserCard from '../components/UserCard'
import Loader from '../components/Loader'
import './UsersPage.css'

const UsersPage = () => {
    const [users, setUsers] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        getUsers()
            .then((res) => setUsers(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false))
    }, [])

    const filtered = users.filter((u) =>
        u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="users-page">
            <div className="users-header">
                <h1>Explore People</h1>
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="search-input"
                />
            </div>

            {loading ? (
                <Loader />
            ) : filtered.length === 0 ? (
                <p className="empty-msg">No users found.</p>
            ) : (
                <div className="users-grid">
                    {filtered.map((user) => (
                        <UserCard key={user._id} user={user} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default UsersPage
