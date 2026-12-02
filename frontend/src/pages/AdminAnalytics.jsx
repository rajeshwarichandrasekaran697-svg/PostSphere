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

function AdminAnalytics() {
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
      setError(err.response?.data?.message || "Unable to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const barChartData = {
    labels: ["User Posts", "Admin Posts"],
    datasets: [
      {
        label: "Number of Posts",
        data: [stats.userPosts, stats.adminPosts],
        backgroundColor: ["#8b5cf6", "#06b6d4"],
        borderRadius: 8,
      },
    ],
  };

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

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>Analytics Overview</h1>
          <p>Monitor platform users and post activity.</p>
        </div>

        <button onClick={fetchStats}>↻ Refresh</button>
      </header>

      {loading && <p>Loading analytics...</p>}

      {error && <div className="admin-error">{error}</div>}

      {!loading && !error && (
        <section className="admin-charts-section">
          <h2>Platform Analytics</h2>

          <div className="admin-charts-grid">
            <div className="admin-chart-card">
              <h3>User vs Admin Posts</h3>

              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { display: false },
                  },
                }}
              />
            </div>

            <div className="admin-chart-card">
              <h3>Users vs Admins</h3>

              <Doughnut
                data={doughnutChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                }}
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminAnalytics;
