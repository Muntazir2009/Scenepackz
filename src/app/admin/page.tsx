"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  Users,
  Download,
  FileVideo,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Loader2,
  Eye,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface AdminStats {
  totalScenepacks: number;
  totalUsers: number;
  totalDownloads: number;
  totalViews: number;
  pendingApprovals: number;
}

interface PendingScenepack {
  id: string;
  title: string;
  category: string;
  quality: string;
  status: string;
  createdAt: string;
  uploader: { name: string; email: string };
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingScenepacks, setPendingScenepacks] = useState<PendingScenepack[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const response = await fetch("/api/admin");
        if (!response.ok) throw new Error("Failed to fetch admin data");
        const data = await response.json();
        setStats(data.stats);
        setPendingScenepacks(data.pendingScenepacks);
        setRecentUsers(data.recentUsers);
      } catch (error) {
        console.error("Error fetching admin data:", error);
        toast.error("Failed to load admin data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      const response = await fetch(`/api/scenepack/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved" }),
      });
      if (!response.ok) throw new Error("Failed to approve");
      toast.success("Scenepack approved!");
      setPendingScenepacks((prev) => prev.filter((sp) => sp.id !== id));
      if (stats) {
        setStats({ ...stats, pendingApprovals: stats.pendingApprovals - 1 });
      }
    } catch {
      toast.error("Failed to approve scenepack");
    }
  };

  const handleReject = async (id: string) => {
    try {
      const response = await fetch(`/api/scenepack/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected" }),
      });
      if (!response.ok) throw new Error("Failed to reject");
      toast.success("Scenepack rejected");
      setPendingScenepacks((prev) => prev.filter((sp) => sp.id !== id));
      if (stats) {
        setStats({ ...stats, pendingApprovals: stats.pendingApprovals - 1 });
      }
    } catch {
      toast.error("Failed to reject scenepack");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this scenepack?")) return;
    try {
      const response = await fetch(`/api/scenepack/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete");
      toast.success("Scenepack deleted");
    } catch {
      toast.error("Failed to delete scenepack");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar user={{ name: "Admin", email: "admin@mythiceditz17.com", role: "admin" }} />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-500" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar user={{ name: "Admin", email: "admin@mythiceditz17.com", role: "admin" }} />

      <main className="flex-1 py-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-8">
              <div className="h-12 w-12 rounded-xl bg-red-600 flex items-center justify-center">
                <LayoutDashboard className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
                <p className="text-gray-400">Manage your platform</p>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="bg-gray-900/50 border border-red-900/30">
                <TabsTrigger
                  value="dashboard"
                  className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
                >
                  Dashboard
                </TabsTrigger>
                <TabsTrigger
                  value="scenepacks"
                  className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
                >
                  Scenepacks
                </TabsTrigger>
                <TabsTrigger
                  value="users"
                  className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
                >
                  Users
                </TabsTrigger>
                <TabsTrigger
                  value="settings"
                  className="data-[state=active]:bg-red-600 data-[state=active]:text-white text-gray-400"
                >
                  Settings
                </TabsTrigger>
              </TabsList>

              {/* Dashboard Tab */}
              <TabsContent value="dashboard" className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-gray-900/50 border-red-900/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm text-gray-400">Total Scenepacks</CardTitle>
                      <Package className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-white">{stats?.totalScenepacks || 0}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900/50 border-red-900/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm text-gray-400">Total Users</CardTitle>
                      <Users className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-white">{stats?.totalUsers || 0}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900/50 border-red-900/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm text-gray-400">Total Downloads</CardTitle>
                      <Download className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-white">
                        {stats?.totalDownloads ? `${(stats.totalDownloads / 1000).toFixed(0)}K` : "0"}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gray-900/50 border-red-900/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm text-gray-400">Pending Approvals</CardTitle>
                      <FileVideo className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-white">{stats?.pendingApprovals || 0}</div>
                      {stats?.pendingApprovals ? (
                        <p className="text-xs text-yellow-500 mt-1">Needs attention</p>
                      ) : null}
                    </CardContent>
                  </Card>
                </div>

                {/* Pending Approvals */}
                <Card className="bg-gray-900/50 border-red-900/30">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <FileVideo className="h-5 w-5 text-red-500" />
                      Pending Approvals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pendingScenepacks.length === 0 ? (
                      <div className="text-center py-8 text-gray-400">
                        No pending scenepacks
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow className="border-red-900/30">
                            <TableHead className="text-gray-400">Title</TableHead>
                            <TableHead className="text-gray-400">Category</TableHead>
                            <TableHead className="text-gray-400">Uploader</TableHead>
                            <TableHead className="text-gray-400">Uploaded</TableHead>
                            <TableHead className="text-gray-400 text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {pendingScenepacks.map((sp) => (
                            <TableRow key={sp.id} className="border-red-900/30">
                              <TableCell className="text-white font-medium">{sp.title}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="border-red-600/30 text-red-400">
                                  {sp.category}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-gray-300">{sp.uploader?.name || "Unknown"}</TableCell>
                              <TableCell className="text-gray-400">
                                {new Date(sp.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                    onClick={() => handleApprove(sp.id)}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-red-600/30 text-red-400 hover:bg-red-600/10"
                                    onClick={() => handleReject(sp.id)}
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Scenepacks Tab */}
              <TabsContent value="scenepacks" className="space-y-6">
                <Card className="bg-gray-900/50 border-red-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">All Scenepacks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className="border-red-900/30">
                          <TableHead className="text-gray-400">Title</TableHead>
                          <TableHead className="text-gray-400">Category</TableHead>
                          <TableHead className="text-gray-400">Status</TableHead>
                          <TableHead className="text-gray-400">Views</TableHead>
                          <TableHead className="text-gray-400">Downloads</TableHead>
                          <TableHead className="text-gray-400 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingScenepacks.map((sp) => (
                          <TableRow key={sp.id} className="border-red-900/30">
                            <TableCell className="text-white font-medium">{sp.title}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-red-600/30 text-red-400">
                                {sp.category}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge className="bg-yellow-600 text-white">Pending</Badge>
                            </TableCell>
                            <TableCell className="text-gray-300">0</TableCell>
                            <TableCell className="text-gray-300">0</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-gray-400">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-gray-900 border-red-900/30">
                                  <DropdownMenuItem className="text-gray-300 focus:text-red-400 focus:bg-red-600/10">
                                    <Eye className="h-4 w-4 mr-2" />
                                    View
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-gray-300 focus:text-red-400 focus:bg-red-600/10"
                                    onClick={() => handleApprove(sp.id)}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className="bg-red-900/30" />
                                  <DropdownMenuItem 
                                    className="text-red-500 focus:bg-red-600/10"
                                    onClick={() => handleDelete(sp.id)}
                                  >
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Users Tab */}
              <TabsContent value="users" className="space-y-6">
                <Card className="bg-gray-900/50 border-red-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Manage Users</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow className="border-red-900/30">
                          <TableHead className="text-gray-400">Name</TableHead>
                          <TableHead className="text-gray-400">Email</TableHead>
                          <TableHead className="text-gray-400">Role</TableHead>
                          <TableHead className="text-gray-400">Joined</TableHead>
                          <TableHead className="text-gray-400 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentUsers.map((user) => (
                          <TableRow key={user.id} className="border-red-900/30">
                            <TableCell className="text-white font-medium">{user.name || "N/A"}</TableCell>
                            <TableCell className="text-gray-300">{user.email}</TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  user.role === "admin"
                                    ? "bg-red-600 text-white"
                                    : "bg-gray-700 text-gray-300"
                                }
                              >
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-gray-400">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-gray-400">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-gray-900 border-red-900/30">
                                  <DropdownMenuItem className="text-gray-300 focus:text-red-400 focus:bg-red-600/10">
                                    Make Admin
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className="bg-red-900/30" />
                                  <DropdownMenuItem className="text-red-500 focus:bg-red-600/10">
                                    Ban User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings" className="space-y-6">
                <Card className="bg-gray-900/50 border-red-900/30">
                  <CardHeader>
                    <CardTitle className="text-white">Platform Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-4 border-b border-red-900/30">
                      <div>
                        <h4 className="text-white font-medium">Require Approval</h4>
                        <p className="text-gray-400 text-sm">New uploads need admin approval</p>
                      </div>
                      <Button variant="outline" className="border-red-600/30 text-red-400">
                        Enabled
                      </Button>
                    </div>
                    <div className="flex items-center justify-between py-4 border-b border-red-900/30">
                      <div>
                        <h4 className="text-white font-medium">Allow Mega Links</h4>
                        <p className="text-gray-400 text-sm">Users can add Mega download links</p>
                      </div>
                      <Button variant="outline" className="border-red-600/30 text-red-400">
                        Enabled
                      </Button>
                    </div>
                    <div className="flex items-center justify-between py-4">
                      <div>
                        <h4 className="text-white font-medium">Maintenance Mode</h4>
                        <p className="text-gray-400 text-sm">Disable site for maintenance</p>
                      </div>
                      <Button variant="outline" className="border-gray-600 text-gray-400">
                        Disabled
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
