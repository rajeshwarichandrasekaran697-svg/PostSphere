import { useEffect, useState } from "react";
import API from "../services/api";
import "./AdminDashboard.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalPosts: 0,
    userPosts: 0,
    adminPosts: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/stats");
      setStats(response.data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard statistics",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
    },
    {
      title: "Total Posts",
      value: stats.totalPosts,
      icon: "📝",
    },
    {
      title: "User Posts",
      value: stats.userPosts,
      icon: "📸",
    },
  ];

  // User Posts only - Admin Posts removed
  const barChartData = {
    labels: ["User Posts"],
    datasets: [
      {
        label: "Number of Posts",
        data: [stats.userPosts],
        backgroundColor: "#8b5cf6",
        borderRadius: 8,
        barThickness: 80,
      },
    ],
  };

  // Users vs Admins
  const doughnutChartData = {
    labels: ["Users", "Admins"],
    datasets: [
      {
        data: [stats.totalUsers, stats.totalAdmins],
        backgroundColor: ["#8b5cf6", "#06b6d4"],
        borderWidth: 0,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    radius: "70%",
    plugins: {
      legend: {
        position: "top",
      },
    },
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>PostSphere Admin Dashboard</h1>
          <p>Welcome Admin! Manage your social platform.</p>
        </div>

        <button onClick={fetchStats}>↻ Refresh</button>
      </header>

      {loading && <p>Loading statistics...</p>}

      {error && <div className="admin-error">{error}</div>}

      {!loading && !error && (
        <>
          <section className="admin-stats-grid">
            {statCards.map((card) => (
              <div className="admin-stat-card" key={card.title}>
                <div className="admin-stat-icon">{card.icon}</div>

                <div>
                  <h3>{card.title}</h3>
                  <h2>{card.value}</h2>
                </div>
              </div>
            ))}
          </section>

          <section className="admin-welcome-card">
            <h2>Welcome to PostSphere Management</h2>
            <p>
              Monitor users, posts and platform activity from one dashboard.
            </p>
          </section>

          <section className="admin-charts-section">
            <h2>Platform Analytics</h2>

            <div className="admin-charts-grid">
              {/* User Posts Chart */}
              <div className="admin-chart-card">
                <h3>User Posts</h3>

                <div className="admin-chart-wrapper">
                  <Bar data={barChartData} options={barOptions} />
                </div>
              </div>

              {/* Users vs Admins Chart */}
              <div className="admin-chart-card">
                <h3>Users vs Admins</h3>

                <div className="admin-chart-wrapper">
                  <Doughnut
                    data={doughnutChartData}
                    options={doughnutOptions}
                  />
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
