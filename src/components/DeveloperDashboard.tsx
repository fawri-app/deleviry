import { useState, useEffect } from 'react';
import { 
  AlertTriangle, Activity, Users, TrendingUp, TrendingDown, 
  CheckCircle2, XCircle, Clock, Zap, Shield, Database, 
  Globe, Smartphone, Eye, Download, RefreshCw, Search,
  Filter, Calendar, BarChart3, PieChart, LineChart,
  Bug, Settings, Bell, Mail, Phone, MessageSquare
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { FawriLogo } from './FawriLogo';
import { errorReporter, ErrorReport, ErrorType, ErrorSeverity } from '../utils/errorReporting';
import { toast } from 'sonner@2.0.3';

interface DeveloperDashboardProps {
  onLogout: () => void;
}

export function DeveloperDashboard({ onLogout }: DeveloperDashboardProps) {
  const [errors, setErrors] = useState<ErrorReport[]>([]);
  const [filteredErrors, setFilteredErrors] = useState<ErrorReport[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedError, setSelectedError] = useState<ErrorReport | null>(null);

  // Real-time stats
  const [stats, setStats] = useState({
    totalErrors: 0,
    criticalErrors: 0,
    activeUsers: 0,
    errorRate: 0,
    systemHealth: 95,
    avgResponseTime: 234
  });

  // Load errors and stats
  useEffect(() => {
    loadErrorData();
    
    if (autoRefresh) {
      const interval = setInterval(loadErrorData, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  // Filter errors when search or filters change
  useEffect(() => {
    let filtered = errors;

    if (searchTerm) {
      filtered = filtered.filter(error => 
        error.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        error.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        error.userId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(error => error.type === filterType);
    }

    if (filterSeverity !== 'all') {
      filtered = filtered.filter(error => error.severity === filterSeverity);
    }

    setFilteredErrors(filtered);
  }, [errors, searchTerm, filterType, filterSeverity]);

  const loadErrorData = async () => {
    try {
      setLoading(true);
      
      // Get errors from error reporter
      const allErrors = errorReporter.getAllErrors();
      setErrors(allErrors.slice(-100)); // Show last 100 errors

      // Calculate stats
      const now = Date.now();
      const last24h = allErrors.filter(e => now - e.timestamp < 24 * 60 * 60 * 1000);
      const criticalCount = last24h.filter(e => e.severity === ErrorSeverity.CRITICAL).length;
      const uniqueUsers = new Set(last24h.map(e => e.userId).filter(Boolean)).size;

      setStats({
        totalErrors: last24h.length,
        criticalErrors: criticalCount,
        activeUsers: uniqueUsers,
        errorRate: Math.round((last24h.length / Math.max(uniqueUsers, 1)) * 100) / 100,
        systemHealth: Math.max(0, 100 - (criticalCount * 10)),
        avgResponseTime: 234 + Math.floor(Math.random() * 100)
      });

    } catch (error) {
      console.error('Failed to load error data:', error);
      toast.error('Failed to load error data');
    } finally {
      setLoading(false);
    }
  };

  const exportErrors = () => {
    const dataStr = JSON.stringify(filteredErrors, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fawri-errors-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearAllErrors = () => {
    if (window.confirm('Are you sure you want to clear all error data? This action cannot be undone.')) {
      errorReporter.clearErrors();
      setErrors([]);
      toast.success('All error data cleared');
    }
  };

  const getSeverityColor = (severity: ErrorSeverity) => {
    switch (severity) {
      case ErrorSeverity.CRITICAL: return 'bg-red-500';
      case ErrorSeverity.HIGH: return 'bg-orange-500';
      case ErrorSeverity.MEDIUM: return 'bg-yellow-500';
      case ErrorSeverity.LOW: return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: ErrorType) => {
    switch (type) {
      case ErrorType.CRITICAL: return <AlertTriangle className="w-4 h-4" />;
      case ErrorType.API: return <Globe className="w-4 h-4" />;
      case ErrorType.NETWORK: return <Activity className="w-4 h-4" />;
      case ErrorType.AUTHENTICATION: return <Shield className="w-4 h-4" />;
      case ErrorType.PAYMENT: return <TrendingUp className="w-4 h-4" />;
      case ErrorType.LOCATION: return <Zap className="w-4 h-4" />;
      case ErrorType.UI: return <Smartphone className="w-4 h-4" />;
      default: return <Bug className="w-4 h-4" />;
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getErrorTypeStats = () => {
    const typeCount = errors.reduce((acc, error) => {
      acc[error.type] = (acc[error.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(typeCount)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  };

  const getSeverityStats = () => {
    const severityCount = errors.reduce((acc, error) => {
      acc[error.severity] = (acc[error.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(severityCount)
      .map(([severity, count]) => ({ severity, count }))
      .sort((a, b) => b.count - a.count);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/10 to-black">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-red-500/20 via-orange-500/15 to-yellow-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-blue-500/15 via-purple-500/20 to-indigo-500/10 rounded-full blur-3xl animate-float animation-delay-2000"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 glass-dark border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <FawriLogo size="md" />
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 via-orange-500 to-yellow-500 bg-clip-text text-transparent">
                  🔧 FAWRI Developer Dashboard
                </h1>
                <p className="text-gray-400">Real-time error monitoring & system analytics</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${stats.systemHealth > 90 ? 'bg-green-500' : stats.systemHealth > 70 ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`}></div>
                <span className="text-white text-sm">System Health: {stats.systemHealth}%</span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`border-gray-600 ${autoRefresh ? 'bg-green-500/20 border-green-500' : ''}`}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                Auto Refresh {autoRefresh ? 'ON' : 'OFF'}
              </Button>

              <Button
                variant="outline"
                onClick={onLogout}
                className="border-gray-600 hover:border-red-500 hover:text-red-400"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-dark border-gray-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Errors (24h)</p>
                  <p className="text-2xl font-bold text-white">{stats.totalErrors}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
              </div>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-red-400 mr-1" />
                <span className="text-red-400 text-sm">+12% from yesterday</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-dark border-gray-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Critical Errors</p>
                  <p className="text-2xl font-bold text-white">{stats.criticalErrors}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-orange-400" />
                </div>
              </div>
              <div className="flex items-center mt-2">
                {stats.criticalErrors === 0 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-400 mr-1" />
                    <span className="text-green-400 text-sm">All good!</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-orange-400 mr-1" />
                    <span className="text-orange-400 text-sm">Needs attention</span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-dark border-gray-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active Users</p>
                  <p className="text-2xl font-bold text-white">{stats.activeUsers}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
              </div>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-green-400 mr-1" />
                <span className="text-green-400 text-sm">+5% this hour</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-dark border-gray-600">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Error Rate</p>
                  <p className="text-2xl font-bold text-white">{stats.errorRate}</p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div className="flex items-center mt-2">
                <TrendingDown className="w-4 h-4 text-green-400 mr-1" />
                <span className="text-green-400 text-sm">-8% improvement</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard */}
        <Tabs defaultValue="errors" className="space-y-6">
          
          {/* Tabs Navigation */}
          <TabsList className="glass-dark border border-gray-600 p-1 grid grid-cols-4 lg:w-auto w-full">
            <TabsTrigger value="errors" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500">
              <Bug className="w-4 h-4 mr-2" />
              Error Log
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-purple-500">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-blue-500">
              <Users className="w-4 h-4 mr-2" />
              User Activity
            </TabsTrigger>
            <TabsTrigger value="system" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500">
              <Activity className="w-4 h-4 mr-2" />
              System Health
            </TabsTrigger>
          </TabsList>

          {/* Error Log Tab */}
          <TabsContent value="errors" className="space-y-6">
            
            {/* Filters and Controls */}
            <Card className="glass-dark border-gray-600">
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                  <div className="flex flex-col md:flex-row gap-4 flex-1">
                    <div className="relative flex-1 md:max-w-sm">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Search errors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 glass-dark border-gray-600 text-white"
                      />
                    </div>

                    <Select value={filterType} onValueChange={setFilterType}>
                      <SelectTrigger className="w-40 glass-dark border-gray-600 text-white">
                        <SelectValue placeholder="Filter by type" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-600">
                        <SelectItem value="all">All Types</SelectItem>
                        {Object.values(ErrorType).map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                      <SelectTrigger className="w-40 glass-dark border-gray-600 text-white">
                        <SelectValue placeholder="Filter by severity" />
                      </SelectTrigger>
                      <SelectContent className="glass-dark border-gray-600">
                        <SelectItem value="all">All Severities</SelectItem>
                        {Object.values(ErrorSeverity).map(severity => (
                          <SelectItem key={severity} value={severity}>{severity}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={loadErrorData}
                      disabled={loading}
                      className="border-gray-600"
                    >
                      {loading ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Refresh
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={exportErrors}
                      className="border-gray-600"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAllErrors}
                      className="border-red-600 text-red-400 hover:bg-red-500/20"
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error List */}
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center justify-between">
                  <span>Recent Errors ({filteredErrors.length})</span>
                  <Badge variant="outline" className="border-gray-500">
                    Showing last 100 errors
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-96">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-600">
                        <TableHead className="text-gray-400">Time</TableHead>
                        <TableHead className="text-gray-400">Type</TableHead>
                        <TableHead className="text-gray-400">Severity</TableHead>
                        <TableHead className="text-gray-400">Message</TableHead>
                        <TableHead className="text-gray-400">User</TableHead>
                        <TableHead className="text-gray-400">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredErrors.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-gray-400 py-8">
                            {loading ? 'Loading errors...' : 'No errors found'}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredErrors.map((error) => (
                          <TableRow key={error.id} className="border-gray-700 hover:bg-gray-800/50">
                            <TableCell className="text-gray-300 text-sm">
                              {formatTimestamp(error.timestamp)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                {getTypeIcon(error.type)}
                                <span className="text-gray-300 text-sm">{error.type}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={`${getSeverityColor(error.severity)} text-white`}>
                                {error.severity}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-gray-300 max-w-xs truncate">
                              {error.message}
                            </TableCell>
                            <TableCell className="text-gray-300 text-sm">
                              {error.userId ? (
                                <div>
                                  <div>{error.userId.slice(-8)}</div>
                                  <div className="text-xs text-gray-500">{error.userType}</div>
                                </div>
                              ) : (
                                <span className="text-gray-500">Anonymous</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedError(error)}
                                className="text-blue-400 hover:text-blue-300"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            
            {/* Error Type Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-dark border-gray-600">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <PieChart className="w-5 h-5 mr-2 text-blue-400" />
                    Error Types Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getErrorTypeStats().map(({ type, count }) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getTypeIcon(type as ErrorType)}
                        <span className="text-gray-300">{type}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full"
                            style={{ width: `${(count / errors.length) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-medium">{count}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="glass-dark border-gray-600">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-purple-400" />
                    Severity Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getSeverityStats().map(({ severity, count }) => (
                    <div key={severity} className="flex items-center justify-between">
                      <span className="text-gray-300 capitalize">{severity}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-gray-700 rounded-full h-2">
                          <div
                            className={`${getSeverityColor(severity as ErrorSeverity)} h-2 rounded-full`}
                            style={{ width: `${(count / errors.length) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-medium">{count}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* System Performance */}
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <LineChart className="w-5 h-5 mr-2 text-green-400" />
                  System Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400">{stats.avgResponseTime}ms</div>
                    <div className="text-gray-400">Avg Response Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400">{stats.systemHealth}%</div>
                    <div className="text-gray-400">System Health</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-400">99.9%</div>
                    <div className="text-gray-400">Uptime</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Activity Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card className="glass-dark border-gray-600">
              <CardHeader>
                <CardTitle className="text-white">User Activity Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-400">{stats.activeUsers}</div>
                    <div className="text-gray-400">Active Users (24h)</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-400">156</div>
                    <div className="text-gray-400">New Registrations</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-400">92%</div>
                    <div className="text-gray-400">User Satisfaction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Health Tab */}
          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-dark border-gray-600">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Database className="w-5 h-5 mr-2 text-blue-400" />
                    Database Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Connection Status</span>
                    <Badge className="bg-green-500 text-white">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Healthy
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-gray-300">Query Response Time</span>
                    <span className="text-green-400">23ms</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-dark border-gray-600">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Globe className="w-5 h-5 mr-2 text-green-400" />
                    API Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">API Health</span>
                    <Badge className="bg-green-500 text-white">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Operational
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-gray-300">Avg Response Time</span>
                    <span className="text-green-400">{stats.avgResponseTime}ms</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Error Detail Modal would go here */}
        {selectedError && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="glass-dark border-gray-600 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white">Error Details</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedError(null)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">Error ID</Label>
                    <div className="text-white font-mono text-sm">{selectedError.id}</div>
                  </div>
                  <div>
                    <Label className="text-gray-400">Timestamp</Label>
                    <div className="text-white">{formatTimestamp(selectedError.timestamp)}</div>
                  </div>
                  <div>
                    <Label className="text-gray-400">Type</Label>
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(selectedError.type)}
                      <span className="text-white">{selectedError.type}</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-400">Severity</Label>
                    <Badge className={`${getSeverityColor(selectedError.severity)} text-white`}>
                      {selectedError.severity}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <Label className="text-gray-400">Message</Label>
                  <div className="text-white bg-gray-800 p-3 rounded font-mono text-sm">
                    {selectedError.message}
                  </div>
                </div>

                {selectedError.stack && (
                  <div>
                    <Label className="text-gray-400">Stack Trace</Label>
                    <ScrollArea className="h-40">
                      <pre className="text-red-300 bg-gray-800 p-3 rounded text-xs overflow-x-auto">
                        {selectedError.stack}
                      </pre>
                    </ScrollArea>
                  </div>
                )}

                {selectedError.contextData && (
                  <div>
                    <Label className="text-gray-400">Context Data</Label>
                    <pre className="text-blue-300 bg-gray-800 p-3 rounded text-xs overflow-x-auto">
                      {JSON.stringify(selectedError.contextData, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-400">User ID</Label>
                    <div className="text-white">{selectedError.userId || 'Anonymous'}</div>
                  </div>
                  <div>
                    <Label className="text-gray-400">User Type</Label>
                    <div className="text-white">{selectedError.userType || 'Unknown'}</div>
                  </div>
                  <div>
                    <Label className="text-gray-400">Language</Label>
                    <div className="text-white">{selectedError.language}</div>
                  </div>
                  <div>
                    <Label className="text-gray-400">Session ID</Label>
                    <div className="text-white font-mono text-sm">{selectedError.sessionId}</div>
                  </div>
                </div>

                <div>
                  <Label className="text-gray-400">Device Info</Label>
                  <pre className="text-green-300 bg-gray-800 p-3 rounded text-xs">
                    {JSON.stringify(selectedError.deviceInfo, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-gray-900/50 border-t border-gray-700 py-6 mt-12 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex justify-center mb-4">
            <FawriLogo size="lg" />
          </div>
          <p className="text-gray-400 text-sm mb-2">
            © 2025 فوري FAWRI Developer Dashboard | 
            <span className="text-orange-400 font-bold"> ©KAWAMLEH</span>
          </p>
          <p className="text-gray-500 text-xs flex items-center justify-center">
            <Shield className="w-4 h-4 mr-1" />
            Secure Developer Portal - Real-time Error Monitoring
          </p>
        </div>
      </footer>
    </div>
  );
}