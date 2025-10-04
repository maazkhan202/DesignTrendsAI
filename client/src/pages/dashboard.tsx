import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Appointment, AppointmentStats } from "@shared/schema";
import { 
  Phone, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Calendar,
  Filter,
  ArrowUpDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Tooltip } from "recharts";

export default function Dashboard() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const { data, isLoading } = useQuery<{ appointments: Appointment[], stats: AppointmentStats }>({
    queryKey: ['/api/appointments'],
  });

  const appointments = data?.appointments || [];
  const stats = data?.stats;

  const filteredAppointments = appointments
    .filter(apt => statusFilter === "all" || apt.status === statusFilter)
    .sort((a, b) => {
      const dateA = new Date(a.callDateTime).getTime();
      const dateB = new Date(b.callDateTime).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  const statusColors: { [key: string]: string } = {
    "Confirmed": "hsl(var(--chart-2))",
    "Not Confirmed": "hsl(var(--chart-3))",
    "Cancelled": "hsl(var(--destructive))",
  };

  const statusData = [
    { name: "Confirmed", value: stats?.confirmedCount || 0, color: statusColors["Confirmed"] },
    { name: "Not Confirmed", value: stats?.notConfirmedCount || 0, color: statusColors["Not Confirmed"] },
    { name: "Cancelled", value: stats?.cancelledCount || 0, color: statusColors["Cancelled"] },
  ];

  const formatDateTime = (dateTime: string) => {
    if (!dateTime || dateTime === "N/A") return "N/A";
    try {
      const date = new Date(dateTime);
      return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return "N/A";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40 backdrop-blur-sm bg-card/95">
        <div className="px-4 py-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Medical Clinic Dashboard</h1>
              <p className="text-sm text-muted-foreground">Client appointment tracking & analytics</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Phone className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-6 max-w-7xl mx-auto pb-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card data-testid="kpi-total-calls">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Total Calls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalCalls || 0}</div>
            </CardContent>
          </Card>

          <Card data-testid="kpi-bookings-confirmed">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Bookings Confirmed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{stats?.totalBookingsConfirmed || 0}</div>
            </CardContent>
          </Card>

          <Card data-testid="kpi-avg-call-duration">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Avg Call Duration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.averageCallDuration || "0:00"}</div>
            </CardContent>
          </Card>

          <Card data-testid="kpi-peak-call-time">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Peak Call Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.peakCallTime || "N/A"}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {/* Calls per Day */}
          <Card className="md:col-span-2" data-testid="chart-calls-per-day">
            <CardHeader>
              <CardTitle className="text-base">Calls per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats?.callsPerDay || []}>
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Booking Conversion Rate */}
          <Card data-testid="chart-conversion-rate">
            <CardHeader>
              <CardTitle className="text-base">Booking Conversion Rate</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center h-[200px]">
              <div className="text-5xl font-bold text-primary mb-2">{stats?.conversionRate || 0}%</div>
              <p className="text-sm text-muted-foreground">Calls converted to bookings</p>
            </CardContent>
          </Card>
        </div>

        {/* Cancelled vs Confirmed Chart */}
        <Card className="mb-6" data-testid="chart-status-distribution">
          <CardHeader>
            <CardTitle className="text-base">Appointment Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 grid grid-cols-3 gap-4 w-full">
                {statusData.map((item) => (
                  <div key={item.name} className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm font-medium">{item.name}</span>
                    </div>
                    <div className="text-2xl font-bold">{item.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appointments Table */}
        <Card data-testid="appointments-table">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle className="text-base">Appointments</CardTitle>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]" data-testid="filter-status">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Confirmed">Confirmed</SelectItem>
                    <SelectItem value="Not Confirmed">Not Confirmed</SelectItem>
                    <SelectItem value="Cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  data-testid="sort-date"
                >
                  <ArrowUpDown className="w-4 h-4 mr-2" />
                  {sortOrder === "desc" ? "Latest" : "Oldest"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Date/Time</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Client Info</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Service Type</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAppointments.map((apt, index) => (
                    <tr key={index} className="border-b border-border hover:bg-muted/50" data-testid={`appointment-row-${index}`}>
                      <td className="py-3 px-2">
                        <div className="text-sm font-medium">{formatDateTime(apt.appointmentDateTime)}</div>
                        <div className="text-xs text-muted-foreground">Called: {formatDateTime(apt.callDateTime)}</div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="text-sm font-medium">{apt.clientName}</div>
                        <div className="text-xs text-muted-foreground">{apt.phone}</div>
                      </td>
                      <td className="py-3 px-2 text-sm">{apt.serviceType}</td>
                      <td className="py-3 px-2">
                        <span 
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            apt.status === "Confirmed" ? "bg-primary/10 text-primary" :
                            apt.status === "Cancelled" ? "bg-destructive/10 text-destructive" :
                            "bg-muted text-muted-foreground"
                          }`}
                          data-testid={`status-${index}`}
                        >
                          {apt.status}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <Button variant="ghost" size="sm" data-testid={`action-${index}`}>
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
