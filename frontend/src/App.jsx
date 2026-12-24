import { useEffect, useMemo, useState } from "react";
import "./App.css";

import {
  LayoutDashboard,
  Users,
  Wallet,
  ArrowLeftRight,
  Settings,
  Search,
  Plus,
  Pencil,
  ArrowUpRight,
  CalendarDays,
  Download,
  Trash2,
  CreditCard,
  Building2,
  CircleDollarSign,
  CheckCircle2,
  Activity,
  FileText,
  ShieldCheck,
  Banknote,
  TrendingUp,
  Menu,
  X,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const EMPLOYEE_URL = "/api/employees";
const PAYMENT_URL = "/api/payments";
const ATTENDANCE_URL = "/api/attendance";
const HOLIDAY_URL = "/api/holidays";

const COLORS = ["#5478F5", "#21B8A6", "#F3A64A", "#A78BFA", "#F07891"];

const currency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const shortCurrency = (amount) => {
  const value = Number(amount || 0);

  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;

  return `₹${value}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getLocalDate = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

function Avatar({ name }) {
  const initial = name?.charAt(0)?.toUpperCase() || "E";

  return <div className="employee-avatar">{initial}</div>;
}

function StatusBadge({ status }) {
  const value = (status || "Completed").toLowerCase();

  return (
    <span className={`status-badge ${value}`}>
      <span className="status-dot" />
      {status || "Completed"}
    </span>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className="stat-bottom">
        <span className="stat-subtitle">{subtitle}</span>
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="section-title">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [employees, setEmployees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Employee editing
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);

  // Attendance
  const [attendanceDate, setAttendanceDate] = useState(getLocalDate);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [attendanceStatuses, setAttendanceStatuses] = useState({});
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // Company holidays
  const [holidays, setHolidays] = useState([]);
  const [holidayLoading, setHolidayLoading] = useState(false);

  const [holidayForm, setHolidayForm] = useState({
    holidayDate: "",
    holidayName: "",
  });

  const [employeeForm, setEmployeeForm] = useState({
    employeeName: "",
    email: "",
    department: "",
    salary: "",
  });

  const [paymentForm, setPaymentForm] = useState({
    employeeId: "",
    amount: "",
    paymentMethod: "Bank Transfer",
  });

  useEffect(() => {
    refreshData();
    loadHolidays();
  }, []);

  async function refreshData() {
    setDataLoading(true);
    setError("");

    try {
      const [employeeResponse, paymentResponse] = await Promise.all([
        fetch(EMPLOYEE_URL),
        fetch(PAYMENT_URL),
      ]);

      if (!employeeResponse.ok || !paymentResponse.ok) {
        throw new Error("Unable to connect to the backend.");
      }

      const employeeData = await employeeResponse.json();
      const paymentData = await paymentResponse.json();

      setEmployees(Array.isArray(employeeData) ? employeeData : []);
      setPayments(Array.isArray(paymentData) ? paymentData : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDataLoading(false);
    }
  }

  // =========================
  // COMPANY HOLIDAY FUNCTIONS
  // =========================

  async function loadHolidays() {
    setHolidayLoading(true);

    try {
      const response = await fetch(HOLIDAY_URL);

      if (!response.ok) {
        throw new Error("Unable to load company holidays.");
      }

      const data = await response.json();

      setHolidays(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Holiday loading error:", err);
    } finally {
      setHolidayLoading(false);
    }
  }

  async function addHoliday(event) {
    event.preventDefault();

    if (!holidayForm.holidayName.trim() || !holidayForm.holidayDate) {
      alert("Please enter a holiday name and date.");
      return;
    }

    setHolidayLoading(true);

    try {
      const response = await fetch(HOLIDAY_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          holidayName: holidayForm.holidayName.trim(),
          holidayDate: holidayForm.holidayDate,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
          data.error || "Unable to add company holiday."
        );
      }

      setHolidayForm({
        holidayDate: "",
        holidayName: "",
      });

      await loadHolidays();

      alert("Company holiday added successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setHolidayLoading(false);
    }
  }

  async function deleteHoliday(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this company holiday?"
    );

    if (!confirmed) return;

    setHolidayLoading(true);

    try {
      const response = await fetch(`${HOLIDAY_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete company holiday.");
      }

      await loadHolidays();

      alert("Company holiday deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setHolidayLoading(false);
    }
  }

  function isCompanyHoliday(date) {
    return holidays.some((holiday) => holiday.holidayDate === date);
  }

  // =========================
  // ATTENDANCE FUNCTIONS
  // =========================

  async function loadAttendance(date = attendanceDate) {
    if (!date) return;

    setAttendanceLoading(true);

    try {
      const response = await fetch(
        `${ATTENDANCE_URL}?date=${encodeURIComponent(date)}`
      );

      if (!response.ok) {
        throw new Error("Unable to load attendance.");
      }

      const data = await response.json();

      setAttendanceRecords(Array.isArray(data) ? data : []);

      const statusMap = {};

      data.forEach((record) => {
        if (record.employee?.id) {
          statusMap[record.employee.id] = record.status;
        }
      });

      setAttendanceStatuses(statusMap);
    } catch (err) {
      alert(err.message);
    } finally {
      setAttendanceLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "Attendance") {
      loadAttendance(attendanceDate);
    }

    if (activePage === "Holidays") {
      loadHolidays();
    }
  }, [activePage, attendanceDate]);

  function changeAttendanceStatus(employeeId, status) {
    setAttendanceStatuses((previous) => ({
      ...previous,
      [employeeId]: status,
    }));
  }

  async function saveAttendance() {
    if (!attendanceDate) {
      alert("Please select an attendance date.");
      return;
    }

    const selectedDate = new Date(`${attendanceDate}T00:00:00`);

    if (selectedDate.getDay() === 0) {
      alert("Sunday is not a working day.");
      return;
    }

    if (isCompanyHoliday(attendanceDate)) {
      alert(
        "This is a company holiday. Attendance cannot be marked."
      );
      return;
    }

    const missingStatus = employees.some(
      (employee) => !attendanceStatuses[employee.id]
    );

    if (missingStatus) {
      alert("Please select attendance status for every employee.");
      return;
    }

    setAttendanceLoading(true);

    try {
      const results = await Promise.all(
        employees.map((employee) => {
          const params = new URLSearchParams({
            employeeId: String(employee.id),
            date: attendanceDate,
            status: attendanceStatuses[employee.id],
          });

          return fetch(`${ATTENDANCE_URL}?${params.toString()}`, {
            method: "POST",
          });
        })
      );

      const failedResponse = results.find((response) => !response.ok);

      if (failedResponse) {
        throw new Error(
          "Some attendance records could not be saved. Please check the backend."
        );
      }

      alert("Attendance saved successfully!");

      await loadAttendance(attendanceDate);
    } catch (err) {
      alert(err.message);
    } finally {
      setAttendanceLoading(false);
    }
  }

  // =========================
  // DASHBOARD CALCULATIONS
  // =========================

  const totalSalary = employees.reduce(
    (sum, employee) => sum + Number(employee.salary || 0),
    0
  );

  const totalPaid = payments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const departmentData = useMemo(() => {
    const groups = {};

    employees.forEach((employee) => {
      const department = employee.department || "Other";
      groups[department] = (groups[department] || 0) + 1;
    });

    return Object.entries(groups).map(([name, value]) => ({
      name,
      value,
    }));
  }, [employees]);

  const statusData = useMemo(() => {
    const groups = {};

    payments.forEach((payment) => {
      const status = payment.status || "Unknown";
      groups[status] = (groups[status] || 0) + 1;
    });

    return Object.entries(groups).map(([name, value]) => ({
      name,
      value,
    }));
  }, [payments]);

  const monthlyData = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      months.push({
        month: date.toLocaleDateString("en-IN", { month: "short" }),
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        amount: 0,
        transactions: 0,
      });
    }

    payments.forEach((payment) => {
      if (!payment.paymentDate) return;

      const paymentDate = new Date(
        `${payment.paymentDate}T00:00:00`
      );

      const matchingMonth = months.find(
        (item) =>
          item.monthIndex === paymentDate.getMonth() &&
          item.year === paymentDate.getFullYear()
      );

      if (matchingMonth) {
        matchingMonth.amount += Number(payment.amount || 0);
        matchingMonth.transactions += 1;
      }
    });

    return months;
  }, [payments]);

  const filteredEmployees = employees.filter((employee) => {
    const value = search.toLowerCase();

    return (
      employee.employeeName?.toLowerCase().includes(value) ||
      employee.email?.toLowerCase().includes(value) ||
      employee.department?.toLowerCase().includes(value)
    );
  });

  const filteredPayments = [...payments].reverse().filter((payment) => {
    const value = search.toLowerCase();

    return (
      payment.employee?.employeeName?.toLowerCase().includes(value) ||
      payment.paymentMethod?.toLowerCase().includes(value) ||
      String(payment.id).includes(value)
    );
  });

  function navigate(page) {
    setActivePage(page);
    setSearch("");
    setSidebarOpen(false);
  }

  // =========================
  // EMPLOYEE FUNCTIONS
  // =========================

  async function addEmployee(event) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(EMPLOYEE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...employeeForm,
          salary: Number(employeeForm.salary),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to add employee.");
      }

      setEmployeeForm({
        employeeName: "",
        email: "",
        department: "",
        salary: "",
      });

      await refreshData();
      alert("Employee added successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateEmployee(event) {
    event.preventDefault();

    if (!editingEmployeeId) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${EMPLOYEE_URL}/${editingEmployeeId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...employeeForm,
            salary: Number(employeeForm.salary),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update employee.");
      }

      setEmployeeForm({
        employeeName: "",
        email: "",
        department: "",
        salary: "",
      });

      setEditingEmployeeId(null);

      await refreshData();

      alert("Employee updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEditing(employee) {
    setEditingEmployeeId(employee.id);

    setEmployeeForm({
      employeeName: employee.employeeName || "",
      email: employee.email || "",
      department: employee.department || "",
      salary: String(employee.salary || ""),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEditing() {
    setEditingEmployeeId(null);

    setEmployeeForm({
      employeeName: "",
      email: "",
      department: "",
      salary: "",
    });
  }

  async function deleteEmployee(id) {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      const response = await fetch(`${EMPLOYEE_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(
          "Unable to delete employee. Payment records may exist."
        );
      }

      await refreshData();
      alert("Employee deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  }

  // =========================
  // PAYMENT FUNCTIONS
  // =========================

  function selectEmployee(id) {
    const employee = employees.find(
      (item) => String(item.id) === String(id)
    );

    setPaymentForm({
      employeeId: id,
      amount: employee ? String(employee.salary) : "",
      paymentMethod: "Bank Transfer",
    });
  }

  async function makePayment(event) {
    event.preventDefault();

    if (!paymentForm.employeeId || Number(paymentForm.amount) <= 0) {
      alert("Please select an employee and enter a valid amount.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(PAYMENT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: Number(paymentForm.employeeId),
          amount: Number(paymentForm.amount),
          paymentMethod: paymentForm.paymentMethod,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Payment failed.");
      }

      setPaymentForm({
        employeeId: "",
        amount: "",
        paymentMethod: "Bank Transfer",
      });

      await refreshData();
      alert("Payment recorded successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  function downloadTransactions() {
    if (payments.length === 0) {
      alert("There are no transactions to export.");
      return;
    }

    const rows = [
      ["Transaction ID", "Employee", "Date", "Method", "Amount", "Status"],
      ...payments.map((payment) => [
        payment.id,
        payment.employee?.employeeName || "Employee",
        payment.paymentDate || "",
        payment.paymentMethod || "",
        payment.amount || 0,
        payment.status || "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "salary-transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  // =========================
  // DASHBOARD PAGE
  // =========================

  function renderDashboard() {
    const recentPayments = [...payments].reverse().slice(0, 5);
    const hasMonthlyPayments = monthlyData.some(
      (item) => item.amount > 0
    );

    return (
      <>
        <PageHeading
          eyebrow="OVERVIEW"
          title="Dashboard"
          description="Welcome back. Here's what's happening with your payroll."
          action={
            <button
              className="primary-button"
              onClick={() => navigate("Payroll")}
            >
              <Plus size={17} /> Process payroll
            </button>
          }
        />

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            {error}
            <button onClick={refreshData}>Retry</button>
          </div>
        )}

        <div className="stats-grid">
          <StatCard
            title="Total employees"
            value={dataLoading ? "..." : employees.length}
            subtitle="Registered employees"
            icon={Users}
            color="blue"
          />

          <StatCard
            title="Monthly payroll"
            value={dataLoading ? "..." : currency(totalSalary)}
            subtitle="Combined monthly salaries"
            icon={Wallet}
            color="purple"
          />

          <StatCard
            title="Total disbursed"
            value={dataLoading ? "..." : currency(totalPaid)}
            subtitle="Recorded payment amount"
            icon={CircleDollarSign}
            color="green"
          />

          <StatCard
            title="Transactions"
            value={dataLoading ? "..." : payments.length}
            subtitle="Total payment records"
            icon={ArrowLeftRight}
            color="orange"
          />
        </div>

        <div className="charts-grid">
          <section className="content-card chart-card payroll-chart">
            <SectionTitle
              title="Payroll overview"
              subtitle="Monthly salary payments over the last 6 months"
            />

            {hasMonthlyPayments ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 15, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E9EDF5"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8792A5", fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8792A5", fontSize: 11 }}
                      tickFormatter={shortCurrency}
                      width={65}
                    />

                    <Tooltip
                      formatter={(value) => [currency(value), "Payments"]}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #E9EDF5",
                      }}
                    />

                    <Bar
                      dataKey="amount"
                      name="Payroll"
                      fill="#5478F5"
                      radius={[7, 7, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={Activity}
                title="No payroll activity yet"
                description="Your monthly payment chart will appear after you record payments."
              />
            )}
          </section>

          <section className="content-card chart-card">
            <SectionTitle
              title="Department distribution"
              subtitle="Employees across departments"
            />

            {departmentData.length > 0 ? (
              <>
                <div className="chart-container pie-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={departmentData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                      >
                        {departmentData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-legend">
                  {departmentData.map((item, index) => (
                    <div className="legend-item" key={item.name}>
                      <span
                        className="legend-dot"
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon={Building2}
                title="No departments yet"
                description="Add employees to see department distribution."
              />
            )}
          </section>
        </div>

        <div className="charts-grid second-chart-row">
          <section className="content-card chart-card">
            <SectionTitle
              title="Payment trends"
              subtitle="Recorded payroll amount by month"
            />

            {hasMonthlyPayments ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyData}
                    margin={{ top: 15, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E9EDF5"
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8792A5", fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#8792A5", fontSize: 11 }}
                      tickFormatter={shortCurrency}
                      width={65}
                    />

                    <Tooltip
                      formatter={(value) => [currency(value), "Payments"]}
                    />

                    <Line
                      type="monotone"
                      dataKey="amount"
                      name="Payment amount"
                      stroke="#21B8A6"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#21B8A6" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={TrendingUp}
                title="No payment trends"
                description="Record payments to see your payment trends."
              />
            )}
          </section>

          <section className="content-card chart-card">
            <SectionTitle
              title="Payment status"
              subtitle="Breakdown of recorded transactions"
            />

            {statusData.length > 0 ? (
              <>
                <div className="chart-container pie-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={4}
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-legend">
                  {statusData.map((item, index) => (
                    <div className="legend-item" key={item.name}>
                      <span
                        className="legend-dot"
                        style={{
                          background: COLORS[index % COLORS.length],
                        }}
                      />
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState
                icon={CreditCard}
                title="No payment records"
                description="Payment status information will appear here."
              />
            )}
          </section>
        </div>

        <section className="content-card workflow-card">
          <SectionTitle
            title="Payroll processing workflow"
            subtitle="How salary processing works in SalaryFlow"
          />

          <div className="workflow">
            <div className="workflow-step">
              <div className="workflow-icon blue">
                <Users size={22} />
              </div>
              <strong>Employees</strong>
              <span>Manage employee records</span>
            </div>

            <div className="workflow-connector">
              <ChevronRight size={22} />
            </div>

            <div className="workflow-step">
              <div className="workflow-icon purple">
                <CalendarDays size={22} />
              </div>
              <strong>Attendance</strong>
              <span>Track daily attendance</span>
            </div>

            <div className="workflow-connector">
              <ChevronRight size={22} />
            </div>

            <div className="workflow-step">
              <div className="workflow-icon orange">
                <Banknote size={22} />
              </div>
              <strong>Payment entry</strong>
              <span>Record salary payment</span>
            </div>

            <div className="workflow-connector">
              <ChevronRight size={22} />
            </div>

            <div className="workflow-step">
              <div className="workflow-icon green">
                <CheckCircle2 size={22} />
              </div>
              <strong>Transaction</strong>
              <span>Save payment record</span>
            </div>
          </div>

          <div className="workflow-action">
            <span>
              <ShieldCheck size={17} />
              All recorded payments are stored in your database.
            </span>

            <button
              className="text-button"
              onClick={() => navigate("Payroll")}
            >
              Start payroll <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        <section className="content-card table-card">
          <SectionTitle
            title="Recent transactions"
            subtitle="Latest salary payment records"
            action={
              <button
                className="text-button"
                onClick={() => navigate("Transactions")}
              >
                View all <ArrowUpRight size={16} />
              </button>
            }
          />

          {recentPayments.length > 0 ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>DATE</th>
                    <th>METHOD</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <div className="employee-info">
                          <Avatar name={payment.employee?.employeeName} />
                          <div>
                            <strong>
                              {payment.employee?.employeeName || "Employee"}
                            </strong>
                            <small>
                              {payment.employee?.department || "—"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{formatDate(payment.paymentDate)}</td>
                      <td>{payment.paymentMethod || "—"}</td>

                      <td className="money-cell">
                        {currency(payment.amount)}
                      </td>

                      <td>
                        <StatusBadge status={payment.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={ArrowLeftRight}
              title="No transactions yet"
              description="Your recent salary payments will appear here."
            />
          )}
        </section>
      </>
    );
  }

  // =========================
  // EMPLOYEES PAGE
  // =========================

  function renderEmployees() {
    return (
      <>
        <PageHeading
          eyebrow="WORKFORCE MANAGEMENT"
          title="Employees"
          description="Manage employee profiles, departments and salary details."
          action={
            <span className="record-count">
              <Users size={16} /> {employees.length} employees
            </span>
          }
        />

        <section className="content-card form-card">
          <SectionTitle
            title={
              editingEmployeeId ? "Edit employee details" : "Add new employee"
            }
            subtitle={
              editingEmployeeId
                ? "Update the employee information below"
                : "Enter the employee details below"
            }
          />

          <form onSubmit={editingEmployeeId ? updateEmployee : addEmployee}>
            <div className="form-grid">
              <div className="form-field">
                <label>Full name</label>
                <input
                  type="text"
                  placeholder="Enter employee name"
                  value={employeeForm.employeeName}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      employeeName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Email address</label>
                <input
                  type="email"
                  placeholder="employee@company.com"
                  value={employeeForm.email}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Department</label>
                <select
                  value={employeeForm.department}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      department: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select department</option>
                  <option>IT</option>
                  <option>HR</option>
                  <option>Finance</option>
                  <option>Marketing</option>
                  <option>Sales</option>
                  <option>Operations</option>
                </select>
              </div>

              <div className="form-field">
                <label>Monthly salary (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter salary"
                  value={employeeForm.salary}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      salary: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="primary-button" disabled={loading}>
                {editingEmployeeId ? (
                  <Pencil size={17} />
                ) : (
                  <Plus size={17} />
                )}

                {loading
                  ? "Saving..."
                  : editingEmployeeId
                    ? "Save changes"
                    : "Add employee"}
              </button>

              {editingEmployeeId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="content-card table-card">
          <SectionTitle
            title="Employee directory"
            subtitle="View and manage all registered employees"
            action={
              <div className="search-box">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            }
          />

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>EMAIL ADDRESS</th>
                  <th>DEPARTMENT</th>
                  <th>MONTHLY SALARY</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="employee-info">
                        <Avatar name={employee.employeeName} />
                        <div>
                          <strong>{employee.employeeName}</strong>
                          <small>ID: {employee.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>{employee.email}</td>

                    <td>
                      <span className="department-tag">
                        {employee.department}
                      </span>
                    </td>

                    <td className="money-cell">
                      {currency(employee.salary)}
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          className="icon-button"
                          title="Edit employee"
                          onClick={() => startEditing(employee)}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          className="icon-button delete-action"
                          title="Delete employee"
                          onClick={() => deleteEmployee(employee.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEmployees.length === 0 && (
            <EmptyState
              icon={Users}
              title="No employees found"
              description="Add an employee or try a different search."
            />
          )}
        </section>
      </>
    );
  }

  // =========================
  // ATTENDANCE PAGE
  // =========================

  function renderAttendance() {
    const presentCount = employees.filter(
      (employee) => attendanceStatuses[employee.id] === "PRESENT"
    ).length;

    const absentCount = employees.filter(
      (employee) => attendanceStatuses[employee.id] === "ABSENT"
    ).length;

    const leaveCount = employees.filter(
      (employee) => attendanceStatuses[employee.id] === "LEAVE"
    ).length;

    const isSunday =
      attendanceDate &&
      new Date(`${attendanceDate}T00:00:00`).getDay() === 0;

    const holiday = holidays.find(
      (item) => item.holidayDate === attendanceDate
    );

    return (
      <>
        <PageHeading
          eyebrow="WORKFORCE MANAGEMENT"
          title="Daily Attendance"
          description="Track employee attendance and manage paid leave."
          action={
            <span className="record-count">
              <CalendarDays size={16} />
              {formatDate(attendanceDate)}
            </span>
          }
        />

        <div className="stats-grid">
          <StatCard
            title="Present"
            value={presentCount}
            subtitle="Employees present"
            icon={CheckCircle2}
            color="green"
          />

          <StatCard
            title="Absent"
            value={absentCount}
            subtitle="Employees absent"
            icon={AlertCircle}
            color="orange"
          />

          <StatCard
            title="Paid leave"
            value={leaveCount}
            subtitle="Approved leave"
            icon={CalendarDays}
            color="purple"
          />

          <StatCard
            title="Total employees"
            value={employees.length}
            subtitle="Registered employees"
            icon={Users}
            color="blue"
          />
        </div>

        <section className="content-card table-card">
          <SectionTitle
            title="Mark daily attendance"
            subtitle="Choose a date and update each employee's attendance status."
            action={
              <button
                className="secondary-button"
                onClick={() => loadAttendance(attendanceDate)}
                disabled={attendanceLoading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            }
          />

          <div className="form-field attendance-date-field">
            <label>Select attendance date</label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
            />
          </div>

          {isSunday ? (
            <EmptyState
              icon={CalendarDays}
              title="Sunday — Weekly holiday"
              description="No attendance is required. Sunday will not reduce employee salary."
            />
          ) : holiday ? (
            <EmptyState
              icon={CalendarDays}
              title={`${holiday.holidayName} — Company Holiday`}
              description="No attendance is required. This holiday is excluded from salary deductions."
            />
          ) : employees.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No employees available"
              description="Add employees before marking attendance."
            />
          ) : (
            <>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>DEPARTMENT</th>
                      <th>MONTHLY SALARY</th>
                      <th>ATTENDANCE STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <div className="employee-info">
                            <Avatar name={employee.employeeName} />
                            <div>
                              <strong>{employee.employeeName}</strong>
                              <small>ID: {employee.id}</small>
                            </div>
                          </div>
                        </td>

                        <td>{employee.department}</td>

                        <td className="money-cell">
                          {currency(employee.salary)}
                        </td>

                        <td>
                          <select
                            value={attendanceStatuses[employee.id] || ""}
                            onChange={(e) =>
                              changeAttendanceStatus(
                                employee.id,
                                e.target.value
                              )
                            }
                          >
                            <option value="">Select status</option>
                            <option value="PRESENT">Present</option>
                            <option value="ABSENT">Absent</option>
                            <option value="LEAVE">Approved Leave</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="form-actions attendance-actions">
                <button
                  className="primary-button"
                  onClick={saveAttendance}
                  disabled={attendanceLoading}
                >
                  <CheckCircle2 size={18} />
                  {attendanceLoading ? "Saving..." : "Save Attendance"}
                </button>
              </div>
            </>
          )}

          <div className="information-box">
            <ShieldCheck size={21} />
            <div>
              <strong>Attendance and salary rules</strong>
              <p>
                Present = full day's salary. Absent = one working day's
                deduction. Approved leave = paid leave. Sundays and company
                holidays are excluded.
              </p>
            </div>
          </div>
        </section>
      </>
    );
  }

  // =========================
  // COMPANY HOLIDAYS PAGE
  // =========================

  function renderHolidays() {
    const sortedHolidays = [...holidays].sort(
      (a, b) => a.holidayDate.localeCompare(b.holidayDate)
    );

    return (
      <>
        <PageHeading
          eyebrow="WORKPLACE CALENDAR"
          title="Company Holidays"
          description="Manage company holidays and exclude them from attendance and salary deductions."
          action={
            <span className="record-count">
              <CalendarDays size={16} />
              {holidays.length} holidays
            </span>
          }
        />

        <div className="stats-grid">
          <StatCard
            title="Registered holidays"
            value={holidays.length}
            subtitle="Company-wide holidays"
            icon={CalendarDays}
            color="purple"
          />

          <StatCard
            title="Attendance rule"
            value="Excluded"
            subtitle="No attendance required"
            icon={ShieldCheck}
            color="green"
          />
        </div>

        <section className="content-card form-card">
          <SectionTitle
            title="Add company holiday"
            subtitle="Enter the holiday name and select the date."
          />

          <form onSubmit={addHoliday}>
            <div className="form-grid">
              <div className="form-field">
                <label>Holiday name</label>
                <input
                  type="text"
                  placeholder="Example: Christmas"
                  value={holidayForm.holidayName}
                  onChange={(e) =>
                    setHolidayForm({
                      ...holidayForm,
                      holidayName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Holiday date</label>
                <input
                  type="date"
                  value={holidayForm.holidayDate}
                  onChange={(e) =>
                    setHolidayForm({
                      ...holidayForm,
                      holidayDate: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={holidayLoading}
              >
                <Plus size={17} />
                {holidayLoading ? "Saving..." : "Add holiday"}
              </button>
            </div>
          </form>
        </section>

        <section className="content-card table-card">
          <SectionTitle
            title="Holiday calendar"
            subtitle="All company holidays registered in the database"
            action={
              <button
                className="secondary-button"
                onClick={loadHolidays}
                disabled={holidayLoading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            }
          />

          {holidayLoading && holidays.length === 0 ? (
            <div className="loading-banner">
              <RefreshCw size={17} className="spin" />
              Loading holidays...
            </div>
          ) : sortedHolidays.length > 0 ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>HOLIDAY DATE</th>
                    <th>HOLIDAY NAME</th>
                    <th>TYPE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedHolidays.map((holiday) => (
                    <tr key={holiday.id}>
                      <td>{formatDate(holiday.holidayDate)}</td>

                      <td>
                        <div className="employee-info">
                          <div className="stat-icon purple">
                            <CalendarDays size={19} />
                          </div>
                          <strong>{holiday.holidayName}</strong>
                        </div>
                      </td>

                      <td>
                        <span className="department-tag">
                          Company holiday
                        </span>
                      </td>

                      <td>
                        <button
                          className="icon-button delete-action"
                          title="Delete holiday"
                          onClick={() => deleteHoliday(holiday.id)}
                          disabled={holidayLoading}
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="No company holidays added"
              description="Add your first company holiday using the form above."
            />
          )}
        </section>

        <div className="information-box">
          <ShieldCheck size={21} />
          <div>
            <strong>How company holidays work</strong>
            <p>
              Registered company holidays are excluded from working-day
              salary calculations. Attendance cannot be marked on these
              dates. Sundays are already excluded automatically.
            </p>
          </div>
        </div>
      </>
    );
  }

  // =========================
  // PAYROLL PAGE
  // =========================

  function renderPayroll() {
    return (
      <>
        <PageHeading
          eyebrow="PAYMENT MANAGEMENT"
          title="Payroll processing"
          description="Create and record employee salary payment entries."
        />

        <div className="payroll-layout">
          <section className="content-card payroll-form">
            <SectionTitle
              title="Create payment"
              subtitle="Enter salary payment details"
            />

            <form onSubmit={makePayment}>
              <div className="form-field">
                <label>Select employee</label>
                <select
                  value={paymentForm.employeeId}
                  onChange={(e) => selectEmployee(e.target.value)}
                  required
                >
                  <option value="">Choose an employee</option>

                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.employeeName} — {employee.department}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Payment amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Enter payment amount"
                  value={paymentForm.amount}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      amount: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label>Payment method</label>
                <select
                  value={paymentForm.paymentMethod}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      paymentMethod: e.target.value,
                    })
                  }
                >
                  <option>Bank Transfer</option>
                  <option>UPI</option>
                  <option>Cash</option>
                </select>
              </div>

              <div className="payment-preview">
                <div>
                  <span>Payment amount</span>
                  <strong>{currency(paymentForm.amount)}</strong>
                </div>
                <div className="preview-icon">
                  <Wallet size={22} />
                </div>
              </div>

              <button
                className="primary-button full-width"
                disabled={loading || employees.length === 0}
              >
                <CheckCircle2 size={18} />
                {loading ? "Processing..." : "Record payment"}
              </button>

              {employees.length === 0 && (
                <p className="form-note">
                  Add an employee before recording a payment.
                </p>
              )}
            </form>
          </section>

          <div className="payroll-side">
            <section className="content-card payroll-info-card">
              <div className="info-icon blue">
                <Users size={21} />
              </div>
              <span>Total employees</span>
              <h2>{employees.length}</h2>
              <small>Registered employee records</small>
            </section>

            <section className="content-card payroll-info-card">
              <div className="info-icon purple">
                <Wallet size={21} />
              </div>
              <span>Monthly payroll</span>
              <h2>{currency(totalSalary)}</h2>
              <small>Combined employee salaries</small>
            </section>

            <section className="content-card payroll-info-card">
              <div className="info-icon green">
                <CircleDollarSign size={21} />
              </div>
              <span>Total disbursed</span>
              <h2>{currency(totalPaid)}</h2>
              <small>Total recorded payments</small>
            </section>

            <div className="information-box">
              <ShieldCheck size={21} />
              <div>
                <strong>Payment information</strong>
                <p>
                  This application records simulated salary payments in the
                  database. It does not transfer actual money to bank accounts.
                </p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // =========================
  // TRANSACTIONS PAGE
  // =========================

  function renderTransactions() {
    return (
      <>
        <PageHeading
          eyebrow="FINANCIAL RECORDS"
          title="Transactions"
          description="Review and export your recorded salary payments."
          action={
            <button
              className="secondary-button"
              onClick={downloadTransactions}
            >
              <Download size={17} /> Export CSV
            </button>
          }
        />

        <div className="stats-grid transaction-stats">
          <StatCard
            title="Total transactions"
            value={payments.length}
            subtitle="Recorded payment entries"
            icon={ArrowLeftRight}
            color="blue"
          />

          <StatCard
            title="Total payment amount"
            value={currency(totalPaid)}
            subtitle="Combined recorded payments"
            icon={CircleDollarSign}
            color="green"
          />
        </div>

        <section className="content-card table-card">
          <SectionTitle
            title="Payment history"
            subtitle="All transaction records stored in your database"
            action={
              <div className="search-box">
                <Search size={17} />
                <input
                  type="search"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            }
          />

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>TRANSACTION ID</th>
                  <th>EMPLOYEE</th>
                  <th>PAYMENT DATE</th>
                  <th>METHOD</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="transaction-id">#PAY-{payment.id}</td>

                    <td>
                      <div className="employee-info">
                        <Avatar name={payment.employee?.employeeName} />
                        <div>
                          <strong>
                            {payment.employee?.employeeName || "Employee"}
                          </strong>
                          <small>
                            {payment.employee?.department || "—"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{formatDate(payment.paymentDate)}</td>
                    <td>{payment.paymentMethod || "—"}</td>

                    <td className="money-cell">
                      {currency(payment.amount)}
                    </td>

                    <td>
                      <StatusBadge status={payment.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredPayments.length === 0 && (
            <EmptyState
              icon={ArrowLeftRight}
              title="No transactions found"
              description="Your payment records will appear here."
            />
          )}
        </section>
      </>
    );
  }

  // =========================
  // SETTINGS PAGE
  // =========================

  function renderSettings() {
    return (
      <>
        <PageHeading
          eyebrow="CONFIGURATION"
          title="Settings"
          description="Application details and system information."
        />

        <section className="content-card settings-card">
          <div className="settings-profile">
            <div className="settings-avatar">S</div>
            <div>
              <h3>SalaryFlow Administrator</h3>
              <p>Payroll management workspace</p>
            </div>
          </div>

          <div className="settings-divider" />

          <SectionTitle
            title="Application information"
            subtitle="Technology stack and platform details"
          />

          {[
            ["Application name", "SalaryFlow Pro"],
            ["Application type", "Payroll Management System"],
            ["Frontend", "React.js + Vite"],
            ["Backend", "Java Spring Boot"],
            ["Database", "MySQL"],
            ["Charts", "Recharts"],
            ["Version", "1.0.0"],
          ].map(([label, value]) => (
            <div className="settings-row" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>
      </>
    );
  }

  // =========================
  // PAGE AND SIDEBAR SETUP
  // =========================

  const pages = {
    Dashboard: renderDashboard,
    Employees: renderEmployees,
    Attendance: renderAttendance,
    Holidays: renderHolidays,
    Payroll: renderPayroll,
    Transactions: renderTransactions,
    Settings: renderSettings,
  };

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Employees", icon: Users },
    { label: "Attendance", icon: CalendarDays },
    { label: "Holidays", icon: CalendarDays },
    { label: "Payroll", icon: Wallet },
    { label: "Transactions", icon: ArrowLeftRight },
  ];

  // =========================
  // MAIN APPLICATION LAYOUT
  // =========================

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <Wallet size={23} />
          </div>

          <div>
            <strong>SalaryFlow</strong>
            <span>PAYROLL PLATFORM</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${activePage === label ? "active" : ""}`}
              onClick={() => navigate(label)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {activePage === label && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon">
              <Activity size={20} />
            </div>

            <strong>Payroll simplified</strong>

            <p>
              Manage employee records and payment activity in one place.
            </p>

            <button onClick={() => navigate("Payroll")}>
              Open payroll <ArrowUpRight size={15} />
            </button>
          </div>

          <button
            className={`nav-link settings-link ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => navigate("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-footer">
            <span>SalaryFlow Pro</span>
            <span>Version 1.0.0</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <button
              className="icon-button refresh-button"
              title="Refresh data"
              onClick={() => {
                refreshData();
                loadHolidays();
              }}
            >
              <RefreshCw size={18} />
            </button>

            <div className="system-status">
              <span />
              System active
            </div>

            <div className="topbar-divider" />

            <div className="admin-info">
              <div className="admin-avatar">A</div>
              <div>
                <strong>Administrator</strong>
                <small>Admin account</small>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          {dataLoading && (
            <div className="loading-banner">
              <RefreshCw size={17} className="spin" />
              Loading payroll data...
            </div>
          )}

          {pages[activePage]()}
        </div>

        <footer className="footer">
          <span>© 2026 SalaryFlow Pro</span>
          <span>Payroll management platform</span>
        </footer>
      </main>
    </div>
  );
}

export default App;