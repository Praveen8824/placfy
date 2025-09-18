import React, { useState } from 'react';
import {
  Users, FileText, ClipboardList, Search, Calendar, MessageSquare, Settings,
  BarChart3, User, Zap, Brain, TrendingUp, UserPlus, Archive, Bell, CreditCard, Building,
  Paperclip, Send, ArrowLeft, MoreVertical
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Sidebar } from './Sidebar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Input } from './ui/input';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Textarea } from './ui/textarea';

interface CombinedDashboardProps {
  user: any;
  profile: any;
  currentView: string;
  setCurrentView: (view: string) => void;
  onLogout: () => void;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  subItems?: SidebarItem[];
}

export function CombinedDashboard({ user, profile, currentView, setCurrentView, onLogout }: CombinedDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [recruiterSubPage, setRecruiterSubPage] = useState('recruiter-dashboard');
  const [hrSubPage, setHrSubPage] = useState('attendance');
  // Messages state (mirrors recruiter dashboard)
  type Conversation = { id: string; name: string; role: string; status: 'Applied' | 'Offered' };
  type ChatMessage = { id: string; from: 'candidate' | 'recruiter'; text: string; timestamp: string };
  const [messagesViewMode, setMessagesViewMode] = useState<'list' | 'chat'>('list');
  const [messagesFilter, setMessagesFilter] = useState<'Applied' | 'Offered'>('Applied');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const appliedConversations: Conversation[] = [
    { id: 'a1', name: 'Rahul Mehta', role: 'Full Stack Dev', status: 'Applied' },
    { id: 'a2', name: 'Aisha Khan', role: 'Backend Dev', status: 'Applied' }
  ];
  const offeredConversations: Conversation[] = [
    { id: 'o1', name: 'Vikram Singh', role: 'Frontend Dev', status: 'Offered' }
  ];
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    a1: [
      { id: 'm1', from: 'candidate', text: 'Can we schedule a call?', timestamp: new Date().toISOString() },
      { id: 'm2', from: 'recruiter', text: 'Sure, does tomorrow 3 PM work?', timestamp: new Date().toISOString() }
    ],
    a2: [
      { id: 'm1', from: 'candidate', text: 'Sharing my portfolio link.', timestamp: new Date().toISOString() }
    ],
    o1: [
      { id: 'm1', from: 'recruiter', text: 'Congrats on the offer!', timestamp: new Date().toISOString() },
      { id: 'm2', from: 'candidate', text: 'Thanks! Joining on 1st.', timestamp: new Date().toISOString() }
    ]
  });
  const [chatInput, setChatInput] = useState('');
  const currentChat = selectedConversation ? chatMessages[selectedConversation.id] || [] : [];
  const formatTime = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const isSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const formatDateLabel = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (isSameDay(d, today)) return 'Today';
    if (isSameDay(d, yesterday)) return 'Yesterday';
    return d.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
  };
  const sendChatMessage = () => {
    if (!selectedConversation || !chatInput.trim()) return;
    const msg: ChatMessage = { id: `cm_${Date.now()}`, from: 'recruiter', text: chatInput.trim(), timestamp: new Date().toISOString() };
    setChatMessages(prev => ({ ...prev, [selectedConversation.id]: [...(prev[selectedConversation.id] || []), msg] }));
    setChatInput('');
  };

  // Interviews (mirror recruiter)
  type InterviewItem = { id: string; candidateName: string; role: string; dateTime: string; mode: 'Online' | 'Onsite' | 'Phone'; status: 'Scheduled' | 'Completed' | 'Cancelled' };
  const [interviews, setInterviews] = useState<InterviewItem[]>([
    { id: 'i1', candidateName: 'Rahul Mehta', role: 'Full Stack Developer', dateTime: new Date(Date.now() + 86400000).toISOString(), mode: 'Online', status: 'Scheduled' },
    { id: 'i2', candidateName: 'Aisha Khan', role: 'Backend Developer', dateTime: new Date(Date.now() + 2*86400000).toISOString(), mode: 'Onsite', status: 'Scheduled' },
    { id: 'i3', candidateName: 'Vikram Singh', role: 'Frontend Developer', dateTime: new Date(Date.now() - 2*86400000).toISOString(), mode: 'Phone', status: 'Completed' }
  ]);
  const [interviewSearch, setInterviewSearch] = useState('');
  const [interviewStatus, setInterviewStatus] = useState<'All' | 'Scheduled' | 'Completed' | 'Cancelled'>('All');
  const [newInterview, setNewInterview] = useState({ candidateName: '', role: '', date: '', time: '', mode: 'Online' as 'Online' | 'Onsite' | 'Phone' });
  const [creatingInterview, setCreatingInterview] = useState(false);
  const filteredInterviews = interviews
    .filter(item => interviewStatus === 'All' ? true : item.status === interviewStatus)
    .filter(item => item.candidateName.toLowerCase().includes(interviewSearch.toLowerCase()) || item.role.toLowerCase().includes(interviewSearch.toLowerCase()))
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  const upcoming = filteredInterviews.filter(i => new Date(i.dateTime).getTime() >= Date.now());
  const past = filteredInterviews.filter(i => new Date(i.dateTime).getTime() < Date.now());
  const handleCreateInterview = () => {
    if (!newInterview.candidateName.trim() || !newInterview.role.trim() || !newInterview.date || !newInterview.time) return;
    setCreatingInterview(true);
    setTimeout(() => {
      const dateTime = new Date(`${newInterview.date}T${newInterview.time}:00`).toISOString();
      setInterviews(prev => [{ id: `i_${Date.now()}`, candidateName: newInterview.candidateName, role: newInterview.role, dateTime, mode: newInterview.mode, status: 'Scheduled' }, ...prev]);
      setNewInterview({ candidateName: '', role: '', date: '', time: '', mode: 'Online' });
      setCreatingInterview(false);
    }, 500);
  };
  const markInterviewStatus = (id: string, status: 'Completed' | 'Cancelled') => {
    setInterviews(prev => prev.map(i => i.id === id ? { ...i, status } : i));
  };

  // Job Posting (mirror recruiter)
  type JobPostingItem = { id: string; title: string; location: string; employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote'; salaryMin?: number; salaryMax?: number; description: string; status: 'Open' | 'Closed'; createdAt: string };
  const [jobPostings, setJobPostings] = useState<JobPostingItem[]>([
    { id: 'j1', title: 'Senior Backend Engineer', location: 'Bangalore', employmentType: 'Full-time', salaryMin: 20, salaryMax: 35, description: 'Node.js, PostgreSQL, AWS', status: 'Open', createdAt: new Date().toISOString() },
    { id: 'j2', title: 'Frontend Developer', location: 'Remote', employmentType: 'Remote', salaryMin: 12, salaryMax: 20, description: 'React, TypeScript, Tailwind', status: 'Open', createdAt: new Date().toISOString() }
  ]);
  const [newJob, setNewJob] = useState({ title: '', location: '', employmentType: 'Full-time' as JobPostingItem['employmentType'], salaryMin: '', salaryMax: '', description: '' });
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<'All' | 'Open' | 'Closed'>('All');
  const filteredJobs = jobPostings.filter(j => jobStatusFilter === 'All' ? true : j.status === jobStatusFilter).filter(j => j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.location.toLowerCase().includes(jobSearch.toLowerCase()));
  const createJobPosting = () => {
    if (!newJob.title.trim() || !newJob.location.trim() || !newJob.description.trim()) return;
    const job: JobPostingItem = { id: `j_${Date.now()}`, title: newJob.title, location: newJob.location, employmentType: newJob.employmentType, salaryMin: newJob.salaryMin ? Number(newJob.salaryMin) : undefined, salaryMax: newJob.salaryMax ? Number(newJob.salaryMax) : undefined, description: newJob.description, status: 'Open', createdAt: new Date().toISOString() };
    setJobPostings(prev => [job, ...prev]);
    setNewJob({ title: '', location: '', employmentType: 'Full-time', salaryMin: '', salaryMax: '', description: '' });
  };
  const toggleJobStatus = (id: string) => setJobPostings(prev => prev.map(j => j.id === id ? { ...j, status: j.status === 'Open' ? 'Closed' : 'Open' } : j));
  const deleteJob = (id: string) => setJobPostings(prev => prev.filter(j => j.id !== id));

  // Subscription (mirror recruiter)
  type SubscriptionPlan = 'Free' | 'Pro' | 'Enterprise';
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>('Free');
  const [billingEmail, setBillingEmail] = useState(profile?.email || '');
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);
  const availablePlans: { name: SubscriptionPlan; price: string; features: string[] }[] = [
    { name: 'Free', price: '₹0', features: ['Basic tools', '1 job posting', 'Community support'] },
    { name: 'Pro', price: '₹1,999/mo', features: ['Unlimited postings', 'AI parsing', 'Priority support'] },
    { name: 'Enterprise', price: 'Custom', features: ['SLA support', 'Dedicated manager', 'Custom integrations'] }
  ];
  const changePlan = (plan: SubscriptionPlan) => {
    if (plan === currentPlan) return;
    setIsUpdatingPlan(true);
    setTimeout(() => { setCurrentPlan(plan); setIsUpdatingPlan(false); }, 600);
  };

  const recruiterPages: SidebarItem[] = [
    { id: 'recruiter-dashboard', label: 'Dashboard', icon: Users },
    { id: 'candidate-sourcing', label: 'Candidate Sourcing', icon: UserPlus },
    { id: 'management', label: 'Candidates & Clients', icon: Archive },
    { id: 'recruiter-interviews', label: 'Interviews', icon: Calendar },
    { id: 'recruiter-messages', label: 'Messages', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'job-posting', label: 'Job Posting', icon: FileText },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'recruiter-profile', label: 'Profile', icon: User },
    { id: 'recruiter-settings', label: 'Settings', icon: Settings }
  ];

  const hrPages: SidebarItem[] = [
    { id: 'attendance', label: 'Attendance', icon: Calendar },
    { id: 'employee', label: 'Employee', icon: User },
    { id: 'task', label: 'Task', icon: ClipboardList },
    { id: 'leave', label: 'Leave', icon: Calendar },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'notification', label: 'Notification', icon: Bell },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'company', label: 'Company', icon: Building }
  ];

  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Users },
    { 
      id: 'recruiter', 
      label: 'Recruiter', 
      icon: FileText,
      subItems: recruiterPages
    },
    {
      id: 'hr',
      label: 'HR',
      icon: ClipboardList,
      subItems: hrPages
    }
  ];

  const renderDashboardHome = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome to PLACFY HR Management, {profile.firstName}!
        </h1>
        <p className="opacity-90">
          Complete workforce lifecycle management with AI-powered recruitment and HR automation.
        </p>
        <div className="flex items-center space-x-4 mt-4">
          <Badge className="bg-white/20 text-white border-white/30">
            <Zap className="h-3 w-3 mr-1" />
            Full Access
          </Badge>
          <Badge className="bg-white/20 text-white border-white/30">
            <Brain className="h-3 w-3 mr-1" />
            AI Powered
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
          <TabsTrigger value="hr">HR Management</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-4 gap-6">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Candidates</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">150</div>
                <p className="text-xs text-muted-foreground">
                  <TrendingUp className="inline h-3 w-3 mr-1" />
                  +12% this month
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">HR Tasks</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-xs text-muted-foreground">
                  5 pending approval
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24</div>
                <p className="text-xs text-muted-foreground">
                  2 new this week
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Placements</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">
                  This month
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Recruitment Activity</CardTitle>
                <CardDescription>Latest candidate sourcing and placements</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div className="flex-1">
                    <div className="font-medium">New document processed</div>
                    <div className="text-sm text-gray-600">50 candidates extracted from Naukri.com</div>
                  </div>
                  <Badge variant="secondary">2h ago</Badge>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <Users className="h-5 w-5 text-green-600" />
                  <div className="flex-1">
                    <div className="font-medium">Interview scheduled</div>
                    <div className="text-sm text-gray-600">Senior Developer position - 3 candidates</div>
                  </div>
                  <Badge variant="secondary">4h ago</Badge>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <div className="flex-1">
                    <div className="font-medium">Placement confirmed</div>
                    <div className="text-sm text-gray-600">Full Stack Developer at TechCorp</div>
                  </div>
                  <Badge variant="secondary">1d ago</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>HR Activities</CardTitle>
                <CardDescription>Task management and employee activities</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                  <ClipboardList className="h-5 w-5 text-yellow-600" />
                  <div className="flex-1">
                    <div className="font-medium">Performance review due</div>
                    <div className="text-sm text-gray-600">Q4 reviews for development team</div>
                  </div>
                  <Badge variant="secondary">Today</Badge>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-red-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-red-600" />
                  <div className="flex-1">
                    <div className="font-medium">Leave approval pending</div>
                    <div className="text-sm text-gray-600">3 requests waiting for approval</div>
                  </div>
                  <Badge variant="secondary">2h ago</Badge>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <User className="h-5 w-5 text-green-600" />
                  <div className="flex-1">
                    <div className="font-medium">New employee onboarded</div>
                    <div className="text-sm text-gray-600">Sarah Johnson - UI/UX Designer</div>
                  </div>
                  <Badge variant="secondary">3h ago</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="recruitment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recruitment Tools</CardTitle>
              <CardDescription>AI-powered candidate sourcing and management</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <Button 
                onClick={() => setCurrentView('candidates')}
                className="h-auto p-4 flex flex-col items-start space-y-2"
                variant="outline"
              >
                <Search className="h-6 w-6 text-blue-600" />
                <div className="text-left">
                  <div className="font-medium">Candidate Database</div>
                  <div className="text-sm text-gray-600">Search and filter candidates with AI</div>
                </div>
              </Button>
              
              <Button 
                onClick={() => setCurrentView('recruitment')}
                className="h-auto p-4 flex flex-col items-start space-y-2"
                variant="outline"
              >
                <FileText className="h-6 w-6 text-green-600" />
                <div className="text-left">
                  <div className="font-medium">Extract Data</div>
                  <div className="text-sm text-gray-600">Upload and process candidate documents</div>
                </div>
              </Button>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Brain className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="text-lg">AI Resume Parsing</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  Automatically extract candidate information from resumes and job portal data
                </p>
                <div className="text-2xl font-bold text-blue-600 mb-1">98%</div>
                <div className="text-xs text-gray-500">Accuracy Rate</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Search className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle className="text-lg">Smart Filtering</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  Advanced search and filtering by skills, experience, location, and salary
                </p>
                <div className="text-2xl font-bold text-green-600 mb-1">12+</div>
                <div className="text-xs text-gray-500">Filter Options</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="text-lg">Match Scoring</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-gray-600 mb-4">
                  AI-powered candidate matching and ranking based on job requirements
                </p>
                <div className="text-2xl font-bold text-purple-600 mb-1">85%</div>
                <div className="text-xs text-gray-500">Average Match Score</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="hr" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>HR Management Tools</CardTitle>
              <CardDescription>Complete employee lifecycle management</CardDescription>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-4">
              <Button 
                onClick={() => setCurrentView('hr')}
                className="h-auto p-4 flex flex-col items-start space-y-2"
                variant="outline"
              >
                <ClipboardList className="h-6 w-6 text-blue-600" />
                <div className="text-left">
                  <div className="font-medium">Browse HR Sections</div>
                  <div className="text-sm text-gray-600">Use the sidebar HR dropdown</div>
                </div>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );

  const renderRecruiterPages = () => {
    switch (recruiterSubPage) {
      case 'recruiter-dashboard':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Recruiter Dashboard</h1>
              <p className="text-gray-600">Overview of recruitment activities and candidate pipeline</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Recruitment Overview</h3>
                <p className="text-gray-600 mb-4">Comprehensive recruitment dashboard and analytics</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
      case 'candidate-sourcing':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Candidate Sourcing</h1>
              <p className="text-gray-600">Upload documents to extract candidate information</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Document Upload & Processing</h3>
                <p className="text-gray-600 mb-4">AI-powered candidate data extraction from job portals</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
      case 'management':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Candidates & Clients</h1>
              <p className="text-gray-600">Manage candidate database and client relationships</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <Archive className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Management Module</h3>
                <p className="text-gray-600 mb-4">Use recruiter dashboard to access full features</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
      case 'recruiter-interviews':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Interview Management</h1>
                <p className="text-gray-600">Schedule and manage candidate interviews</p>
              </div>
              <div className="flex items-center space-x-2">
                <Input placeholder="Search by candidate or role" value={interviewSearch} onChange={(e) => setInterviewSearch(e.target.value)} className="w-64" />
                <select value={interviewStatus} onChange={(e) => setInterviewStatus(e.target.value as any)} className="border rounded-md px-2 py-1 text-sm">
                  <option>All</option>
                  <option>Scheduled</option>
                  <option>Completed</option>
                  <option>Cancelled</option>
                </select>
              </div>
            </div>
            <Card>
              <CardHeader><CardTitle>Schedule New Interview</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-5 gap-3">
                <Input placeholder="Candidate name" value={newInterview.candidateName} onChange={(e) => setNewInterview(prev => ({ ...prev, candidateName: e.target.value }))} />
                <Input placeholder="Role" value={newInterview.role} onChange={(e) => setNewInterview(prev => ({ ...prev, role: e.target.value }))} />
                <Input type="date" value={newInterview.date} onChange={(e) => setNewInterview(prev => ({ ...prev, date: e.target.value }))} />
                <Input type="time" value={newInterview.time} onChange={(e) => setNewInterview(prev => ({ ...prev, time: e.target.value }))} />
                <select value={newInterview.mode} onChange={(e) => setNewInterview(prev => ({ ...prev, mode: e.target.value as any }))} className="border rounded-md px-2 py-1 text-sm">
                  <option>Online</option>
                  <option>Onsite</option>
                  <option>Phone</option>
                </select>
                <div className="md:col-span-5 flex justify-end">
                  <Button onClick={handleCreateInterview} disabled={creatingInterview}>{creatingInterview ? 'Scheduling...' : 'Schedule Interview'}</Button>
                </div>
              </CardContent>
            </Card>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>Upcoming</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {upcoming.length > 0 ? upcoming.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{item.candidateName} • {item.role}</div>
                        <div className="text-sm text-gray-600">{new Date(item.dateTime).toLocaleString()} • {item.mode}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge>{item.status}</Badge>
                        <Button size="sm" variant="outline" onClick={() => markInterviewStatus(item.id, 'Completed')}>Mark Completed</Button>
                        <Button size="sm" variant="outline" onClick={() => markInterviewStatus(item.id, 'Cancelled')}>Cancel</Button>
                      </div>
                    </div>
                  )) : (<div className="text-sm text-gray-600">No upcoming interviews</div>)}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Past</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {past.length > 0 ? past.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{item.candidateName} • {item.role}</div>
                        <div className="text-sm text-gray-600">{new Date(item.dateTime).toLocaleString()} • {item.mode}</div>
                      </div>
                      <Badge variant="secondary">{item.status}</Badge>
                    </div>
                  )) : (<div className="text-sm text-gray-600">No past interviews</div>)}
                </CardContent>
              </Card>
            </div>
          </div>
        );
      case 'recruiter-messages':
        return (
          <div className="h-full flex flex-col">
            <div className="mb-4">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages</h1>
              <p className="text-gray-600">Applied and Offered conversations</p>
            </div>
            {messagesViewMode === 'list' ? (
              <Card>
                <CardContent className="p-0">
                  <Accordion type="single" collapsible defaultValue="conversations">
                    <AccordionItem value="conversations">
                      <AccordionTrigger className="px-4">Conversations</AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">Filter by</div>
                          <div className="inline-flex rounded-md border overflow-hidden">
                            <button onClick={() => setMessagesFilter('Applied')} className={`px-3 py-1 text-sm ${messagesFilter === 'Applied' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Applied</button>
                            <button onClick={() => setMessagesFilter('Offered')} className={`px-3 py-1 text-sm ${messagesFilter === 'Offered' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Offered</button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {(messagesFilter === 'Applied' ? appliedConversations : offeredConversations).map(c => (
                            <button key={c.id} onClick={() => { setSelectedConversation(c); setMessagesViewMode('chat'); }} className="w-full text-left p-3 border rounded-lg hover:bg-gray-50">
                              <div className="font-medium">{c.name}</div>
                              <div className="text-sm text-gray-600">{c.role}</div>
                            </button>
                          ))}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            ) : (
              <Card className="flex-1 flex flex-col">
                <div className="px-4 py-2 border-b flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button onClick={() => setMessagesViewMode('list')} className="p-1 hover:bg-gray-100 rounded-md"><ArrowLeft className="h-5 w-5" /></button>
                    <Avatar className="h-8 w-8"><AvatarFallback>{selectedConversation ? selectedConversation.name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase() : 'C'}</AvatarFallback></Avatar>
                    <div>
                      <div className="text-sm font-semibold">{selectedConversation ? selectedConversation.name : 'Conversation'}</div>
                      <div className="text-xs text-gray-500">{selectedConversation?.role || ''}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {selectedConversation && (
                      <Badge className={`text-xs ${selectedConversation.status === 'Offered' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>{selectedConversation.status}</Badge>
                    )}
                    <button className="p-1 hover:bg-gray-100 rounded-md"><MoreVertical className="h-5 w-5" /></button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto space-y-3 px-4 py-3">
                  {currentChat.length > 0 ? currentChat.map((m, idx) => {
                    const prev = idx > 0 ? currentChat[idx-1] : null;
                    const showDate = !prev || formatDateLabel(prev.timestamp) !== formatDateLabel(m.timestamp);
                    return (
                      <div key={m.id}>
                        {showDate && (
                          <div className="flex justify-center my-2">
                            <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-1 rounded-full">{formatDateLabel(m.timestamp)}</span>
                          </div>
                        )}
                        <div className={`flex items-end ${m.from === 'recruiter' ? 'justify-end' : 'justify-start'}`}>
                          {m.from === 'candidate' && (
                            <Avatar className="h-6 w-6 mr-2"><AvatarFallback>{selectedConversation?.name?.[0] || 'C'}</AvatarFallback></Avatar>
                          )}
                          <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm ${m.from === 'recruiter' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'}`}>
                            <div>{m.text}</div>
                            <div className={`text-[10px] mt-1 ${m.from === 'recruiter' ? 'text-blue-100' : 'text-gray-500'}`}>{formatTime(m.timestamp)}</div>
                          </div>
                          {m.from === 'recruiter' && (
                            <Avatar className="h-6 w-6 ml-2"><AvatarFallback>R</AvatarFallback></Avatar>
                          )}
                        </div>
                      </div>
                    );
                  }) : (
                    <div className="text-sm text-gray-600">No messages yet. Say hello!</div>
                  )}
                </div>
                <div className="border-t p-3 flex items-center space-x-2">
                  <Button variant="outline" className="px-3"><Paperclip className="h-4 w-4" /></Button>
                  <Input placeholder="Type a message" value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') sendChatMessage(); }} />
                  <Button onClick={sendChatMessage} disabled={!chatInput.trim()} className="px-3"><Send className="h-4 w-4" /></Button>
                </div>
              </Card>
            )}
          </div>
        );
      case 'job-posting':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Posting</h1>
                <p className="text-gray-600">Create and manage job postings across platforms</p>
              </div>
              <div className="flex items-center space-x-2">
                <Input placeholder="Search jobs" value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} className="w-64" />
                <select value={jobStatusFilter} onChange={(e) => setJobStatusFilter(e.target.value as any)} className="border rounded-md px-2 py-1 text-sm">
                  <option>All</option>
                  <option>Open</option>
                  <option>Closed</option>
                </select>
              </div>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>New Job</CardTitle>
                <CardDescription>Publish a new opening</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid md:grid-cols-2 gap-3">
                  <Input placeholder="Job title" value={newJob.title} onChange={(e) => setNewJob(prev => ({ ...prev, title: e.target.value }))} />
                  <Input placeholder="Location" value={newJob.location} onChange={(e) => setNewJob(prev => ({ ...prev, location: e.target.value }))} />
                  <select value={newJob.employmentType} onChange={(e) => setNewJob(prev => ({ ...prev, employmentType: e.target.value as any }))} className="border rounded-md px-2 py-1 text-sm">
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Remote</option>
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <Input type="number" placeholder="Min CTC (LPA)" value={newJob.salaryMin} onChange={(e) => setNewJob(prev => ({ ...prev, salaryMin: e.target.value }))} />
                    <Input type="number" placeholder="Max CTC (LPA)" value={newJob.salaryMax} onChange={(e) => setNewJob(prev => ({ ...prev, salaryMax: e.target.value }))} />
                  </div>
                </div>
                <Textarea placeholder="Job description, required skills, responsibilities" value={newJob.description} onChange={(e) => setNewJob(prev => ({ ...prev, description: e.target.value }))} rows={4} />
                <div className="flex justify-end">
                  <Button onClick={createJobPosting}>Publish Job</Button>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Posted Jobs</CardTitle>
                <CardDescription>Manage your active and closed postings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {filteredJobs.length > 0 ? filteredJobs.map(job => (
                  <div key={job.id} className="p-4 border rounded-lg flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium">{job.title}</h4>
                        <Badge variant="secondary">{job.employmentType}</Badge>
                      </div>
                      <div className="text-sm text-gray-600">{job.location} • {job.salaryMin ? `₹${job.salaryMin}L` : '—'} - {job.salaryMax ? `₹${job.salaryMax}L` : '—'}</div>
                      <div className="text-sm text-gray-700">{job.description}</div>
                      <div className="text-xs text-gray-500">Posted {new Date(job.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={job.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{job.status}</Badge>
                      <Button size="sm" variant="outline" onClick={() => toggleJobStatus(job.id)}>{job.status === 'Open' ? 'Close' : 'Reopen'}</Button>
                      <Button size="sm" variant="outline" onClick={() => deleteJob(job.id)}>Delete</Button>
                    </div>
                  </div>
                )) : (<div className="text-sm text-gray-600">No job postings yet</div>)}
              </CardContent>
            </Card>
          </div>
        );
      case 'subscription':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Subscription</h1>
              <p className="text-gray-600">Manage your plan and billing details</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Current Plan</CardTitle>
                <CardDescription>Your active subscription</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold">{currentPlan}</div>
                  <div className="text-sm text-gray-600">Billing Email</div>
                  <Input className="mt-1 w-80" placeholder="billing@company.com" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} />
                </div>
                <CreditCard className="h-10 w-10 text-gray-400" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Plans</CardTitle>
                <CardDescription>Choose the plan that fits you</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-4">
                {availablePlans.map(p => (
                  <Card key={p.name} className={currentPlan === p.name ? 'border-blue-300' : ''}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>{p.name}</span>
                        <span className="text-base font-normal text-gray-700">{p.price}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <ul className="text-sm text-gray-700 list-disc pl-5">
                        {p.features.map(f => (<li key={f}>{f}</li>))}
                      </ul>
                      <div className="pt-3">
                        <Button disabled={isUpdatingPlan || currentPlan === p.name} onClick={() => changePlan(p.name)} className="w-full">
                          {currentPlan === p.name ? 'Current Plan' : isUpdatingPlan ? 'Updating...' : 'Choose Plan'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>
        );
      case 'recruiter-profile':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile</h1>
              <p className="text-gray-600">Your recruiter profile information</p>
            </div>
            <Card>
              <CardHeader><CardTitle>Personal Details</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                <div><div className="text-gray-500">First Name</div><div className="font-medium">{profile.firstName || '—'}</div></div>
                <div><div className="text-gray-500">Last Name</div><div className="font-medium">{profile.lastName || '—'}</div></div>
                <div><div className="text-gray-500">Company</div><div className="font-medium">{profile.company || '—'}</div></div>
                <div><div className="text-gray-500">Phone</div><div className="font-medium">{profile.phone || '—'}</div></div>
                <div><div className="text-gray-500">Role</div><Badge variant="secondary">{profile.role || '—'}</Badge></div>
                <div><div className="text-gray-500">Active Status</div><div className="font-medium">{profile.isActive ? 'Active' : 'Inactive'}</div></div>
              </CardContent>
            </Card>
          </div>
        );
      case 'recruiter-settings':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Recruiter Settings</h1>
              <p className="text-gray-600">Configure recruiter preferences</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Settings</h3>
                <p className="text-gray-600 mb-4">Configure recruiter preferences</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Recruiter Dashboard</h1>
              <p className="text-gray-600">Overview of recruitment activities</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Recruitment Module</h3>
                <p className="text-gray-600 mb-4">Access all recruitment features</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  const renderHRPages = () => {
    switch (hrSubPage) {
      case 'attendance':
      case 'employee':
      case 'task':
      case 'leave':
      case 'messages':
      case 'notification':
      case 'performance':
      case 'profile':
      case 'settings':
      case 'company':
        const hrConfig = {
          'attendance': { title: 'Attendance', description: 'Track attendance, time, and payroll', icon: Calendar },
          'employee': { title: 'Employee', description: 'Manage employee records and information', icon: User },
          'task': { title: 'Task', description: 'Assign and track HR tasks', icon: ClipboardList },
          'leave': { title: 'Leave', description: 'Leave requests and approval workflows', icon: Calendar },
          'messages': { title: 'Messages', description: 'Team and employee communications', icon: MessageSquare },
          'notification': { title: 'Notification', description: 'System alerts and updates', icon: Bell },
          'performance': { title: 'Performance', description: 'Performance reviews and OKRs', icon: BarChart3 },
          'profile': { title: 'Profile', description: 'Manage your profile information', icon: User },
          'settings': { title: 'Settings', description: 'HR configuration and preferences', icon: Settings },
          'company': { title: 'Company', description: 'Organization profile and settings', icon: Building }
        }[hrSubPage];
        const HRIcon = hrConfig?.icon || ClipboardList;
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{hrConfig?.title}</h1>
              <p className="text-gray-600">{hrConfig?.description}</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <HRIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">{hrConfig?.title} Module</h3>
                <p className="text-gray-600 mb-4">{hrConfig?.description}</p>
                <Badge variant="secondary">Coming Soon</Badge>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">HR</h1>
              <p className="text-gray-600">Select a section from the HR dropdown</p>
            </div>
          </div>
        );
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return renderDashboardHome();
      case 'recruiter':
        return renderRecruiterPages();
      case 'hr':
        return renderHRPages();
      default:
        return renderDashboardHome();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        items={sidebarItems}
        currentView={currentView}
        setCurrentView={setCurrentView}
        userProfile={profile}
        onLogout={onLogout}
        recruitmentSubPage={recruiterSubPage}
        setRecruitmentSubPage={setRecruiterSubPage}
        hrSubPage={hrSubPage}
        setHrSubPage={setHrSubPage}
      />
      <main className="flex-1 p-6 overflow-auto">
        {renderView()}
      </main>
    </div>
  );
}