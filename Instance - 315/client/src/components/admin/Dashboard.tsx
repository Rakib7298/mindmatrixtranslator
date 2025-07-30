import * as React from 'react';
import { NeuButton } from '@/components/ui/neu-button';
import { 
  BarChart3, 
  Users, 
  Globe, 
  TrendingUp, 
  Activity,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { motion } from 'framer-motion';

const translationData = [
  { date: '2024-01', translations: 1200, users: 450 },
  { date: '2024-02', translations: 1800, users: 680 },
  { date: '2024-03', translations: 2400, users: 890 },
  { date: '2024-04', translations: 3200, users: 1200 },
  { date: '2024-05', translations: 4100, users: 1560 },
  { date: '2024-06', translations: 4800, users: 1800 },
];

const languageData = [
  { name: 'English', value: 35, color: '#8b5cf6' },
  { name: 'Bengali', value: 25, color: '#06b6d4' },
  { name: 'Hindi', value: 15, color: '#10b981' },
  { name: 'Arabic', value: 12, color: '#f59e0b' },
  { name: 'Chinese', value: 8, color: '#ef4444' },
  { name: 'Others', value: 5, color: '#6b7280' },
];

const featureUsage = [
  { feature: 'Text Translation', usage: 4800 },
  { feature: 'Voice Translation', usage: 2300 },
  { feature: 'Image OCR', usage: 1200 },
  { feature: 'AR Translation', usage: 800 },
  { feature: 'Chat AI', usage: 1500 },
  { feature: 'Collaborative', usage: 600 },
];

export function Dashboard() {
  const [timeRange, setTimeRange] = React.useState('7d');
  const [selectedMetric, setSelectedMetric] = React.useState('translations');

  const metrics = [
    {
      title: 'Total Translations',
      value: '48,234',
      change: '+12.5%',
      icon: Globe,
      color: 'text-blue-500',
    },
    {
      title: 'Active Users',
      value: '8,934',
      change: '+8.2%',
      icon: Users,
      color: 'text-green-500',
    },
    {
      title: 'Success Rate',
      value: '98.7%',
      change: '+0.3%',
      icon: CheckCircle,
      color: 'text-emerald-500',
    },
    {
      title: 'Avg Response Time',
      value: '234ms',
      change: '-5.1%',
      icon: Clock,
      color: 'text-orange-500',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Monitor translation system performance and usage</p>
        </div>
        
        <div className="flex gap-2">
          {['24h', '7d', '30d', '90d'].map((range) => (
            <NeuButton
              key={range}
              onClick={() => setTimeRange(range)}
              variant={timeRange === range ? 'primary' : 'ghost'}
              size="sm"
            >
              {range}
            </NeuButton>
          ))}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="neu-card rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`neu-card p-3 rounded-xl ${metric.color}`}>
                <metric.icon className="h-6 w-6" />
              </div>
              <span
                className={`text-sm font-medium ${
                  metric.change.startsWith('+') ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {metric.change}
              </span>
            </div>
            <h3 className="text-2xl font-bold mb-2">{metric.value}</h3>
            <p className="text-sm text-muted-foreground">{metric.title}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Translation Trends */}
        <div className="neu-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Translation Trends</h3>
            <div className="flex gap-2">
              <NeuButton
                onClick={() => setSelectedMetric('translations')}
                variant={selectedMetric === 'translations' ? 'primary' : 'ghost'}
                size="sm"
              >
                Translations
              </NeuButton>
              <NeuButton
                onClick={() => setSelectedMetric('users')}
                variant={selectedMetric === 'users' ? 'primary' : 'ghost'}
                size="sm"
              >
                Users
              </NeuButton>
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={translationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="date" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey={selectedMetric}
                stroke="hsl(var(--primary))"
                strokeWidth={3}
                dot={{ fill: 'hsl(var(--primary))', r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Language Distribution */}
        <div className="neu-card rounded-3xl p-6">
          <h3 className="text-xl font-semibold mb-6">Language Distribution</h3>
          
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={languageData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {languageData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          
          <div className="grid grid-cols-2 gap-2 mt-4">
            {languageData.map((lang) => (
              <div key={lang.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: lang.color }}
                />
                <span className="text-xs text-muted-foreground">
                  {lang.name} ({lang.value}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Feature Usage */}
        <div className="lg:col-span-2 neu-card rounded-3xl p-6">
          <h3 className="text-xl font-semibold mb-6">Feature Usage</h3>
          
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={featureUsage} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                type="number"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <YAxis 
                dataKey="feature"
                type="category"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                width={100}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Bar
                dataKey="usage"
                fill="hsl(var(--primary))"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* System Status */}
        <div className="neu-card rounded-3xl p-6">
          <h3 className="text-xl font-semibold mb-6">System Status</h3>
          
          <div className="space-y-4">
            {[
              { service: 'Translation API', status: 'operational', uptime: '99.9%' },
              { service: 'Voice Service', status: 'operational', uptime: '99.7%' },
              { service: 'OCR Service', status: 'degraded', uptime: '97.2%' },
              { service: 'Chat AI', status: 'operational', uptime: '99.8%' },
              { service: 'Database', status: 'operational', uptime: '100%' },
            ].map((service) => (
              <div key={service.service} className="neu-inset rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{service.service}</span>
                  <div className="flex items-center gap-2">
                    {service.status === 'operational' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                    )}
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        service.status === 'operational'
                          ? 'bg-green-500/20 text-green-300'
                          : 'bg-orange-500/20 text-orange-300'
                      }`}
                    >
                      {service.status}
                    </span>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Uptime: {service.uptime}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-border/30">
            <NeuButton className="w-full gap-2">
              <Activity className="h-4 w-4" />
              View Detailed Logs
            </NeuButton>
          </div>
        </div>
      </div>
    </div>
  );
}