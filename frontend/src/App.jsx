
import { useEffect, useState } from "react";
import "./App.css";
import AdminDashboard from "./AdminDashboard";

const API = "http://localhost:8080";

// MAIN APP
function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    fetch(`${API}/auth/me`, {
      credentials: "include",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("No active session");
        }
        return response.json();
      })
      .then((data) => setCurrentUser(data))
      .catch(() => setCurrentUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  if (checkingSession) {
    return <h2>Checking session...</h2>;
  }

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  // ADMIN DASHBOARD
  if (currentUser.role === "ADMIN") {
    return (
      <AdminDashboard
        user={currentUser}
        onLogout={setCurrentUser}
      />
    );
  }

  // STAFF DASHBOARD
  if (currentUser.role === "STAFF") {
    return (
      <StaffDashboard
        user={currentUser}
        onLogout={setCurrentUser}
      />
    );
  }

  // STUDENT DASHBOARD
  return (
    <StudentDashboard
      user={currentUser}
      onLogout={setCurrentUser}
    />
  );
}

// LOGIN
function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        setError("Invalid username or password.");
        return;
      }

      const data = await response.json();
      onLogin(data);
    } catch (error) {
      setError("Unable to connect to backend.");
      console.error(error);
    }
  };

  return (
    <div className="app login-page">
      <header>
        <h1>Student Management System</h1>
        <p>Please login to continue</p>
      </header>

      <main>
        <section className="form-section">
          <h2>Welcome Back</h2>
          <p>Login to access your account.</p>

          <form onSubmit={handleLogin}>
            <input
              type="text"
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

            <button type="submit">Login</button>
          </form>

          {error && <p className="error-message">{error}</p>}
        </section>
      </main>
    </div>
  );
}

// STAFF DASHBOARD
function StaffDashboard({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [editId, setEditId] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [accountUsername, setAccountUsername] = useState("");
  const [accountPassword, setAccountPassword] = useState("");

  const fetchStudents = async (search = "") => {
    try {
      const url = search.trim()
        ? `${API}/students/search?name=${encodeURIComponent(search)}`
        : `${API}/students`;

      const response = await fetch(url, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to fetch students");
      }

      setStudents(await response.json());
    } catch (error) {
      console.error(error);
      alert("Unable to load students.");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const clearForm = () => {
    setName("");
    setAge("");
    setEmail("");
    setCourse("");
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const studentData = {
      name,
      age: Number(age),
      email,
      course,
    };

    const url = editId
      ? `${API}/students/${editId}`
      : `${API}/students`;

    try {
      const response = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(studentData),
      });

      if (!response.ok) {
        alert("Please check the student details.");
        return;
      }

      alert(
        editId
          ? "Student updated successfully!"
          : "Student added successfully!"
      );

      clearForm();
      fetchStudents(searchName);
    } catch (error) {
      alert("Unable to connect to backend.");
      console.error(error);
    }
  };

  const editStudent = (student) => {
    setEditId(student.id);
    setName(student.name);
    setAge(student.age);
    setEmail(student.email);
    setCourse(student.course);

    document.getElementById("student-form")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/students/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        alert("Unable to delete student.");
        return;
      }

      alert("Student deleted successfully!");
      fetchStudents(searchName);
    } catch (error) {
      alert("Unable to connect to backend.");
      console.error(error);
    }
  };

  const createStudentAccount = async (e) => {
    e.preventDefault();

    const params = new URLSearchParams({
      studentId,
      username: accountUsername,
      password: accountPassword,
    });

    try {
      const response = await fetch(
        `${API}/auth/create-student?${params.toString()}`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      const message = await response.text();

      if (!response.ok) {
        alert(message || "Unable to create student account.");
        return;
      }

      alert(message);
      setStudentId("");
      setAccountUsername("");
      setAccountPassword("");
    } catch (error) {
      alert("Unable to connect to backend.");
      console.error(error);
    }
  };

  const handleLogout = async () => {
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

  const totalCourses = new Set(
    students.map((student) => student.course)
  ).size;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h2>SMS<span>.</span></h2>
          <p>Management System</p>
        </div>

        <nav className="sidebar-nav">
          <a href="#overview" className="active">Dashboard</a>
          <a href="#students">Students</a>
          <a href="#student-form">Add Student</a>
          <a href="#account-form">Create Account</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Logged in as</p>
          <h3>{user.username}</h3>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <div>
            <h1>Staff Dashboard</h1>
            <p>Manage your student records and accounts.</p>
          </div>

          <div className="admin-info">
            <div className="admin-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <span>{user.username}</span>
          </div>
        </div>

        <div className="dashboard-content">
          <section id="overview">
            <div className="section-heading">
              <h2>Overview</h2>
              <p>Here's what's happening in your system.</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <p>Total Students</p>
                <h2>{students.length}</h2>
                <span>Assigned students</span>
              </div>

              <div className="stat-card">
                <p>Total Courses</p>
                <h2>{totalCourses}</h2>
                <span>Available courses</span>
              </div>

              <div className="stat-card">
                <p>Account Role</p>
                <h2>Staff</h2>
                <span>Staff access</span>
              </div>
            </div>
          </section>

          <section id="students" className="dashboard-section">
            <div className="section-heading">
              <h2>Student Management</h2>
              <p>View, search and manage assigned student records.</p>
            </div>

            <div className="table-container">
              <div className="table-toolbar">
                <h3>My Students</h3>
                <input
                  type="text"
                  placeholder="Search by student name..."
                  value={searchName}
                  onChange={(e) => {
                    setSearchName(e.target.value);
                    fetchStudents(e.target.value);
                  }}
                />
              </div>

              <table className="student-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="6">No students found.</td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.id}>
                        <td>#{student.id}</td>
                        <td>{student.name}</td>
                        <td>{student.age}</td>
                        <td>{student.email}</td>
                        <td>{student.course}</td>
                        <td>
                          <button
                            className="edit-btn"
                            onClick={() => editStudent(student)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteStudent(student.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section id="student-form" className="dashboard-section">
            <div className="section-heading">
              <h2>{editId ? "Update Student" : "Add New Student"}</h2>
              <p>Enter student information below.</p>
            </div>

            <div className="dashboard-form">
              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  placeholder="Student Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <input
                  type="number"
                  placeholder="Age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min="18"
                  required
                />

                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="Course"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                />

                <button type="submit">
                  {editId ? "Update Student" : "Add Student"}
                </button>

                {editId && (
                  <button type="button" onClick={clearForm}>
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>
          </section>

          <section id="account-form" className="dashboard-section">
            <div className="section-heading">
              <h2>Create Student Account</h2>
              <p>Give a registered student their own login credentials.</p>
            </div>

            <div className="dashboard-form">
              <form onSubmit={createStudentAccount}>
                <input
                  type="number"
                  placeholder="Student ID"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="New Username"
                  value={accountUsername}
                  onChange={(e) => setAccountUsername(e.target.value)}
                  required
                />

                <input
                  type="password"
                  placeholder="New Password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  required
                />

                <button type="submit">Create Student Account</button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// STUDENT DASHBOARD
function StudentDashboard({ user, onLogout }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/students/profile`, {
      credentials: "include",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load profile");
        }
        return response.json();
      })
      .then((data) => setStudent(data))
      .catch((error) => {
        console.error(error);
        alert("Unable to load student profile.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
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
          <p>Student Portal</p>
        </div>

        <nav className="sidebar-nav">
          <a href="#student-overview" className="active">Dashboard</a>
          <a href="#my-profile">My Profile</a>
        </nav>

        <div className="sidebar-bottom">
          <p>Logged in as</p>
          <h3>{user.username}</h3>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome to your student portal.</p>
          </div>

          <div className="admin-info">
            <div className="admin-avatar">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <span>{user.username}</span>
          </div>
        </div>

        <div className="dashboard-content">
          <section id="student-overview">
            <div className="section-heading">
              <h2>Welcome, {user.username}</h2>
              <p>Here's your student dashboard.</p>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <p>Account Role</p>
                <h2>Student</h2>
                <span>Student portal access</span>
              </div>

              <div className="stat-card">
                <p>Student ID</p>
                <h2>{user.studentId ?? "--"}</h2>
                <span>Your registered ID</span>
              </div>
            </div>
          </section>

          <section id="my-profile" className="dashboard-section">
            <div className="section-heading">
              <h2>My Profile</h2>
              <p>Your registered student information.</p>
            </div>

            <div className="profile-card">
              {loading ? (
                <p>Loading profile...</p>
              ) : student ? (
                <>
                  <div className="profile-avatar">
                    {student.name.charAt(0).toUpperCase()}
                  </div>

                  <h2>{student.name}</h2>

                  <div className="profile-details">
                    <p><strong>Student ID:</strong> {student.id}</p>
                    <p><strong>Age:</strong> {student.age}</p>
                    <p><strong>Email:</strong> {student.email}</p>
                    <p><strong>Course:</strong> {student.course}</p>
                  </div>
                </>
              ) : (
                <p>Profile not available.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;
