
import { useEffect, useState } from "react";

const API = "http://localhost:8080";

function AdminDashboard({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [staff, setStaff] = useState([]);

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [studentId, setStudentId] = useState("");
  const [staffUsername, setStaffUsername] = useState("");

  const [resetUsername, setResetUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [studentResponse, staffResponse] = await Promise.all([
        fetch(`${API}/students`, { credentials: "include" }),
        fetch(`${API}/admin/staff`, { credentials: "include" }),
      ]);

      if (!studentResponse.ok || !staffResponse.ok) {
        throw new Error("Unable to load admin data");
      }

      setStudents(await studentResponse.json());
      setStaff(await staffResponse.json());
    } catch (error) {
      console.error(error);
      setMessage("Unable to load dashboard data.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createStaff = async (e) => {
    e.preventDefault();
    setMessage("");

    const params = new URLSearchParams({ name, username, password });

    try {
      const response = await fetch(`${API}/admin/staff?${params}`, {
        method: "POST",
        credentials: "include",
      });

      const result = await response.text();

      if (!response.ok) {
        setMessage(result || "Unable to create staff account.");
        return;
      }

      setMessage(result);
      setName("");
      setUsername("");
      setPassword("");
      loadData();
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to backend.");
    }
  };

  const assignStudent = async (e) => {
    e.preventDefault();
    setMessage("");

    const params = new URLSearchParams({ studentId, staffUsername });

    try {
      const response = await fetch(`${API}/admin/assign-student?${params}`, {
        method: "POST",
        credentials: "include",
      });

      const result = await response.text();
      setMessage(result);

      if (response.ok) {
        setStudentId("");
        setStaffUsername("");
        loadData();
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to backend.");
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setMessage("");

    const params = new URLSearchParams({
      username: resetUsername,
      newPassword,
    });

    try {
      const response = await fetch(
        `${API}/admin/reset-staff-password?${params}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const result = await response.text();
      setMessage(result);

      if (response.ok) {
        setResetUsername("");
        setNewPassword("");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to backend.");
    }
  };

  const logout = async () => {
    try {
      await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error(error);
    }

    onLogout(null);
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h2>SMS<span>.</span></h2>
          <p>Admin Panel</p>
        </div>

        <nav className="sidebar-nav">
          <a href="#admin-overview" className="active">Dashboard</a>
          <a href="#admin-students">Students</a>
          <a href="#admin-staff">Staff</a>
          <a href="#assign-student">Assign Students</a>
          <a href="#reset-password">Reset Password</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Logged in as</p>
          <h3>{user.username}</h3>
          <button onClick={logout}>Logout</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-topbar">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage students, staff and assignments.</p>
          </div>

          <div className="admin-info">
            <div className="admin-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <span>{user.username}</span>
          </div>
        </div>

        <div className="dashboard-content">
          <section id="admin-overview">
            <div className="section-heading">
              <h2>Overview</h2>
              <p>System summary</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <p>Total Students</p>
                <h2>{students.length}</h2>
                <span>Registered students</span>
              </div>

              <div className="stat-card">
                <p>Total Staff</p>
                <h2>{staff.length}</h2>
                <span>Staff accounts</span>
              </div>

              <div className="stat-card">
                <p>Account Role</p>
                <h2>Admin</h2>
                <span>Administrator access</span>
              </div>
            </div>
          </section>

          <section id="admin-students" className="dashboard-section">
            <div className="section-heading">
              <h2>All Students</h2>
              <p>Students registered in the system.</p>
            </div>

            <div className="table-container">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Course</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="5">No students found.</td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.id}>
                        <td>#{student.id}</td>
                        <td>{student.name}</td>
                        <td>{student.age}</td>
                        <td>{student.email}</td>
                        <td>{student.course}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section id="admin-staff" className="dashboard-section">
            <div className="section-heading">
              <h2>Staff Management</h2>
              <p>Create and view staff accounts.</p>
            </div>

            <div className="table-container">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Username</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((member) => (
                    <tr key={member.id}>
                      <td>#{member.id}</td>
                      <td>{member.name}</td>
                      <td>{member.username}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dashboard-form admin-form">
              <h3>Create Staff Account</h3>
              <form onSubmit={createStaff}>
                <input
                  placeholder="Staff Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="submit">Create Staff</button>
              </form>
            </div>
          </section>

          <section id="assign-student" className="dashboard-section">
            <div className="section-heading">
              <h2>Assign Student to Staff</h2>
              <p>Choose a student and a staff username.</p>
            </div>

            <div className="dashboard-form admin-form">
              <form onSubmit={assignStudent}>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} (ID: {student.id})
                    </option>
                  ))}
                </select>

                <select
                  value={staffUsername}
                  onChange={(e) => setStaffUsername(e.target.value)}
                  required
                >
                  <option value="">Select Staff</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.username}>
                      {member.name} ({member.username})
                    </option>
                  ))}
                </select>

                <button type="submit">Assign Student</button>
              </form>
            </div>
          </section>

          <section id="reset-password" className="dashboard-section">
            <div className="section-heading">
              <h2>Reset Staff Password</h2>
              <p>Set a new password for a staff account.</p>
            </div>

            <div className="dashboard-form admin-form">
              <form onSubmit={resetPassword}>
                <select
                  value={resetUsername}
                  onChange={(e) => setResetUsername(e.target.value)}
                  required
                >
                  <option value="">Select Staff</option>
                  {staff.map((member) => (
                    <option key={member.id} value={member.username}>
                      {member.name} ({member.username})
                    </option>
                  ))}
                </select>

                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />

                <button type="submit">Reset Password</button>
              </form>
            </div>
          </section>

          {message && <p className="admin-message">{message}</p>}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
