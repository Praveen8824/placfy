import React, { useState, useEffect } from 'react';
import { toast } from 'sonner@2.0.3';
import {
  Users, FileText, Search, Calendar, MessageSquare, Settings,
  LogOut, Upload, Filter, Download, Eye, User, Mail, Phone,
  MapPin, Briefcase, DollarSign, Clock, Star,
  UserPlus, Archive, CalendarCheck, Bell, CreditCard, Paperclip, Send,
  ArrowLeft, MoreVertical
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Textarea } from './ui/textarea';

import { Sidebar } from './Sidebar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback } from './ui/avatar';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface RecruiterDashboardProps {
  user: any;
  profile: any;
  currentView: string;
  setCurrentView: (view: string) => void;
  onLogout: () => void;
}

interface InterviewItem {
  id: string;
  candidateName: string;
  role: string;
  dateTime: string;
  mode: 'Online' | 'Onsite' | 'Phone';
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}

interface JobPostingItem {
  id: string;
  title: string;
  location: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  status: 'Open' | 'Closed';
  createdAt: string;
  platforms?: string[];
}

type SubscriptionPlan = 'Free' | 'Pro' | 'Enterprise';

export function RecruiterDashboard({ user, profile, currentView, setCurrentView, onLogout }: RecruiterDashboardProps) {
  const [documents, setDocuments] = useState([]);
  const [currentDocument, setCurrentDocument] = useState(null);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    appliedPost: '',
    location: '',
    skill: '',
    experienceMin: ''
  });
  const [facets, setFacets] = useState<{ locations: string[]; skills: string[]; appliedPosts: string[]; experienceRanges: string[] }>({ locations: [], skills: [], appliedPosts: [], experienceRanges: [] });
  const [loading, setLoading] = useState(false);

  const [interviews, setInterviews] = useState<InterviewItem[]>([
    { id: 'i1', candidateName: 'Rahul Mehta', role: 'Full Stack Developer', dateTime: new Date(Date.now() + 86400000).toISOString(), mode: 'Online', status: 'Scheduled' },
    { id: 'i2', candidateName: 'Aisha Khan', role: 'Backend Developer', dateTime: new Date(Date.now() + 2*86400000).toISOString(), mode: 'Onsite', status: 'Scheduled' },
    { id: 'i3', candidateName: 'Vikram Singh', role: 'Frontend Developer', dateTime: new Date(Date.now() - 2*86400000).toISOString(), mode: 'Phone', status: 'Completed' }
  ]);
  const [interviewSearch, setInterviewSearch] = useState('');
  const [interviewStatus, setInterviewStatus] = useState<'All' | 'Scheduled' | 'Completed' | 'Cancelled'>('All');
  const [newInterview, setNewInterview] = useState({
    candidateName: '',
    role: '',
    date: '',
    time: '',
    mode: 'Online' as 'Online' | 'Onsite' | 'Phone'
  });
  const [creatingInterview, setCreatingInterview] = useState(false);

  // Clients management state
  const [managementTab, setManagementTab] = useState<'candidates' | 'clients'>('candidates');
  const [clients, setClients] = useState<Array<{ id: string; company: string; contact: string; email: string; phone: string; status: 'Active' | 'Prospect' }>>([
    { id: 'c1', company: 'TechCorp', contact: 'Anita Sharma', email: 'anita@techcorp.com', phone: '+91 98765 43210', status: 'Active' },
    { id: 'c2', company: 'FinServe', contact: 'Rohit Verma', email: 'rohit@finserve.in', phone: '+91 91234 56789', status: 'Prospect' }
  ]);
  const [newClient, setNewClient] = useState({ company: '', contact: '', email: '', phone: '', status: 'Active' as 'Active' | 'Prospect' });

  // Job Posting state
  const [jobPostings, setJobPostings] = useState<JobPostingItem[]>([
    { id: 'j1', title: 'Senior Backend Engineer', location: 'Bangalore', employmentType: 'Full-time', salaryMin: 20, salaryMax: 35, description: 'Node.js, PostgreSQL, AWS', status: 'Open', createdAt: new Date().toISOString() },
    { id: 'j2', title: 'Frontend Developer', location: 'Remote', employmentType: 'Remote', salaryMin: 12, salaryMax: 20, description: 'React, TypeScript, Tailwind', status: 'Open', createdAt: new Date().toISOString() }
  ]);
  const [newJob, setNewJob] = useState({
    title: '',
    location: '',
    employmentType: 'Full-time' as JobPostingItem['employmentType'],
    salaryMin: '',
    salaryMax: '',
    description: '',
    platforms: [] as string[]
  });
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editJobId, setEditJobId] = useState<string | null>(null);
  const [editJob, setEditJob] = useState({
    title: '',
    location: '',
    employmentType: 'Full-time' as JobPostingItem['employmentType'],
    salaryMin: '',
    salaryMax: '',
    description: '',
    platforms: [] as string[]
  });
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<'All' | 'Open' | 'Closed'>('All');
  const filteredJobs = jobPostings
    .filter(j => jobStatusFilter === 'All' ? true : j.status === jobStatusFilter)
    .filter(j => j.title.toLowerCase().includes(jobSearch.toLowerCase()) || j.location.toLowerCase().includes(jobSearch.toLowerCase()));

  const AVAILABLE_PLATFORMS: Array<{ id: string; name: string; tier: 'Free' | 'Paid' }> = [
    { id: 'naukri', name: 'Naukri', tier: 'Paid' },
    { id: 'linkedin', name: 'LinkedIn', tier: 'Paid' },
    { id: 'indeed', name: 'Indeed', tier: 'Free' },
    { id: 'instahyre', name: 'Instahyre', tier: 'Paid' },
    { id: 'foundit', name: 'Foundit', tier: 'Paid' },
    { id: 'glassdoor', name: 'Glassdoor', tier: 'Free' }
  ];
  const togglePlatform = (id: string) => {
    setNewJob(prev => {
      const exists = prev.platforms.includes(id);
      return { ...prev, platforms: exists ? prev.platforms.filter(p => p !== id) : [...prev.platforms, id] };
    });
  };
  const toggleEditPlatform = (id: string) => {
    setEditJob(prev => {
      const exists = prev.platforms.includes(id);
      return { ...prev, platforms: exists ? prev.platforms.filter(p => p !== id) : [...prev.platforms, id] };
    });
  };

  const createJobPosting = () => {
    if (!newJob.title.trim() || !newJob.location.trim() || !newJob.description.trim()) {
      toast.error('Title, location and description are required');
      return;
    }
    const job: JobPostingItem = {
      id: `j_${Date.now()}`,
      title: newJob.title,
      location: newJob.location,
      employmentType: newJob.employmentType,
      salaryMin: newJob.salaryMin ? Number(newJob.salaryMin) : undefined,
      salaryMax: newJob.salaryMax ? Number(newJob.salaryMax) : undefined,
      description: newJob.description,
      status: 'Open',
      createdAt: new Date().toISOString(),
      platforms: newJob.platforms
    };
    setJobPostings(prev => [job, ...prev]);
    setNewJob({ title: '', location: '', employmentType: 'Full-time', salaryMin: '', salaryMax: '', description: '', platforms: [] });
    toast.success('Job posted');
  };

  const toggleJobStatus = (id: string) => {
    setJobPostings(prev => prev.map(j => j.id === id ? { ...j, status: j.status === 'Open' ? 'Closed' : 'Open' } : j));
  };

  const deleteJob = (id: string) => {
    setJobPostings(prev => prev.filter(j => j.id !== id));
    toast.success('Job removed');
  };
  const startEditJob = (job: JobPostingItem) => {
    setEditJobId(job.id);
    setEditJob({
      title: job.title,
      location: job.location,
      employmentType: job.employmentType,
      salaryMin: job.salaryMin?.toString() || '',
      salaryMax: job.salaryMax?.toString() || '',
      description: job.description,
      platforms: job.platforms || []
    });
    setIsEditOpen(true);
  };
  const saveEditJob = () => {
    if (!editJobId) return;
    if (!editJob.title.trim() || !editJob.location.trim() || !editJob.description.trim()) {
      toast.error('Title, location and description are required');
      return;
    }
    setJobPostings(prev => prev.map(j => j.id === editJobId ? {
      ...j,
      title: editJob.title,
      location: editJob.location,
      employmentType: editJob.employmentType,
      salaryMin: editJob.salaryMin ? Number(editJob.salaryMin) : undefined,
      salaryMax: editJob.salaryMax ? Number(editJob.salaryMax) : undefined,
      description: editJob.description,
      platforms: editJob.platforms
    } : j));
    setIsEditOpen(false);
    setEditJobId(null);
    toast.success('Job updated');
  };

  // Subscription state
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
    setTimeout(() => {
      setCurrentPlan(plan);
      setIsUpdatingPlan(false);
      toast.success(`Switched to ${plan} plan`);
    }, 700);
  };

  // Messaging state
  type Conversation = { id: string; name: string; role: string; status: 'Applied' | 'Offered' };
  type ChatMessage = { id: string; from: 'candidate' | 'recruiter'; text: string; timestamp: string };
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>({
    a1: [
      { id: 'm1', from: 'candidate', text: 'Can we schedule a call?', timestamp: new Date().toISOString() },
      { id: 'm2', from: 'recruiter', text: 'Sure, does tomorrow 3 PM work?', timestamp: new Date().toISOString() }
    ],
    a2: [
      { id: 'm1', from: 'candidate', text: 'Sharing my portfolio link.', timestamp: new Date().toISOString() }
    ],
    o1: [
      { id: 'm1', from: 'recruiter', text: 'Congrats on the offer! Let us know if you have questions.', timestamp: new Date().toISOString() },
      { id: 'm2', from: 'candidate', text: 'Thanks! I accept and will join on the 1st.', timestamp: new Date().toISOString() }
    ]
  });
  const [chatInput, setChatInput] = useState('');
  const [messagesViewMode, setMessagesViewMode] = useState<'list' | 'chat'>('list');
  const [messagesFilter, setMessagesFilter] = useState<'Applied' | 'Offered'>('Applied');
  const appliedConversations: Conversation[] = [
    { id: 'a1', name: 'Rahul Mehta', role: 'Full Stack Dev', status: 'Applied' },
    { id: 'a2', name: 'Aisha Khan', role: 'Backend Dev', status: 'Applied' }
  ];
  const offeredConversations: Conversation[] = [
    { id: 'o1', name: 'Vikram Singh', role: 'Frontend Dev', status: 'Offered' }
  ];
  const allConversations = [...appliedConversations, ...offeredConversations];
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
  const isFullChat = currentView === 'messages' && messagesViewMode === 'chat';
  const sendChatMessage = () => {
    if (!selectedConversation || !chatInput.trim()) return;
    const msg: ChatMessage = { id: `cm_${Date.now()}`, from: 'recruiter', text: chatInput.trim(), timestamp: new Date().toISOString() };
    setChatMessages(prev => ({
      ...prev,
      [selectedConversation.id]: [...(prev[selectedConversation.id] || []), msg]
    }));
    setChatInput('');
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Users },
    { id: 'candidate-sourcing', label: 'Candidate Sourcing', icon: UserPlus },
    { id: 'management', label: 'Candidates & Clients', icon: Archive },
    { id: 'interviews', label: 'Interviews', icon: Calendar },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'job-posting', label: 'Job Posting', icon: FileText },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  useEffect(() => {
    if (currentView === 'management') {
      fetchDocuments();
    }
  }, [currentView]);

  useEffect(() => {
    if (currentDocument?.data) {
      filterData();
    }
  }, [searchTerm, filters, currentDocument]);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-fd26a29c/recruiter/documents`, {
        headers: {
          'Authorization': `Bearer ${user.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        setDocuments(result.documents || []);
        if (result.documents?.length > 0) {
          setCurrentDocument(result.documents[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    setLoading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const baseUrl = (import.meta as any).env?.VITE_API_BASE_URL || '';
      const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/candidate/upload`, {
        method: 'POST',
        headers: {
          ...(user?.token ? { Authorization: `Bearer ${user.token}` } : {}),
        } as any,
        body: form,
      });
      if (!res.ok) throw new Error('Upload failed');
      const result = await res.json();
      toast.success('Document uploaded and processed successfully!');
      // Use extracted candidates and facets to populate local filters/data
      setDocuments([{ id: 'uploaded', data: result.candidates }] as any);
      setCurrentDocument({ id: 'uploaded', data: result.candidates } as any);
      if (result.facets) setFacets(result.facets);
      setFilters({ appliedPost: '', location: '', skill: '', experienceMin: '' });
      setCurrentView('management');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    if (!currentDocument?.data) return;

    let filtered = currentDocument.data;

    if (searchTerm) {
      filtered = filtered.filter((candidate: any) =>
        (candidate.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (candidate.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (candidate.appliedPost || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(candidate.skills) ? candidate.skills.join(', ') : String(candidate.skills || '')).toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.appliedPost) {
      filtered = filtered.filter((candidate: any) =>
        (candidate.appliedPost || '').toLowerCase().includes(filters.appliedPost.toLowerCase())
      );
    }

    if (filters.location) {
      filtered = filtered.filter((candidate: any) =>
        (candidate.location || '').toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.skill) {
      filtered = filtered.filter((candidate: any) => {
        const arr = Array.isArray(candidate.skills) ? candidate.skills : String(candidate.skills || '').split(',').map((s) => s.trim());
        return arr.map((s: string) => s.toLowerCase()).includes(filters.skill.toLowerCase());
      });
    }

    if (filters.experienceMin) {
      const exp = parseInt(filters.experienceMin);
      if (!isNaN(exp)) {
        filtered = filtered.filter((candidate: any) => Number(candidate.experience || 0) >= exp);
      }
    }

    setFilteredData(filtered);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({ appliedPost: '', location: '', skill: '', experienceMin: '' });
  };

  const handleCreateInterview = () => {
    if (!newInterview.candidateName.trim() || !newInterview.role.trim() || !newInterview.date || !newInterview.time) {
      toast.error('Please fill candidate, role, date and time');
      return;
    }
    setCreatingInterview(true);
    setTimeout(() => {
      const dateTime = new Date(`${newInterview.date}T${newInterview.time}:00`).toISOString();
      const created: InterviewItem = {
        id: `i_${Date.now()}`,
        candidateName: newInterview.candidateName,
        role: newInterview.role,
        dateTime,
        mode: newInterview.mode,
        status: 'Scheduled'
      };
      setInterviews(prev => [created, ...prev]);
      setNewInterview({ candidateName: '', role: '', date: '', time: '', mode: 'Online' });
      setCreatingInterview(false);
      toast.success('Interview scheduled');
    }, 600);
  };

  const markInterviewStatus = (id: string, status: 'Completed' | 'Cancelled') => {
    setInterviews(prev => prev.map(item => item.id === id ? { ...item, status } : item));
  };

  const filteredInterviews = interviews
    .filter(item => interviewStatus === 'All' ? true : item.status === interviewStatus)
    .filter(item =>
      item.candidateName.toLowerCase().includes(interviewSearch.toLowerCase()) ||
      item.role.toLowerCase().includes(interviewSearch.toLowerCase())
    )
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  const upcoming = filteredInterviews.filter(i => new Date(i.dateTime).getTime() >= Date.now());
  const past = filteredInterviews.filter(i => new Date(i.dateTime).getTime() < Date.now());

  const renderDashboardHome = () => (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">
          Welcome to AI Recruitment, {profile.firstName}!
        </h1>
        <p className="opacity-90">
          Streamline your recruitment process with AI-powered candidate sourcing and management.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.length}</div>
            <p className="text-xs text-muted-foreground">
              Processed documents
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {documents.reduce((sum, doc: any) => sum + (doc.totalRecords || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Sourced candidates
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12</div>
            <p className="text-xs text-muted-foreground">
              New placements
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with these common tasks</CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-4">
          <Button 
            onClick={() => setCurrentView('candidate-sourcing')}
            className="h-auto p-4 flex flex-col items-start space-y-2"
            variant="outline"
          >
            <Upload className="h-6 w-6 text-blue-600" />
            <div className="text-left">
              <div className="font-medium">Upload Documents</div>
              <div className="text-sm text-gray-600">Extract candidate data from files</div>
            </div>
          </Button>
          
          <Button 
            onClick={() => setCurrentView('management')}
            className="h-auto p-4 flex flex-col items-start space-y-2"
            variant="outline"
          >
            <Search className="h-6 w-6 text-green-600" />
            <div className="text-left">
              <div className="font-medium">Search Candidates</div>
              <div className="text-sm text-gray-600">Find and filter candidates</div>
            </div>
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const renderCandidateSourcing = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Candidate Sourcing</h1>
        <p className="text-gray-600">Upload documents to extract candidate information</p>
      </div>

      <Card className="border-dashed border-2 border-gray-300 hover:border-blue-400 transition-colors">
        <CardContent className="p-8 text-center">
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Documents</h3>
          <p className="text-gray-600 mb-6">
            Support for PDF, Excel, CSV, and DOC files from job portals
          </p>
          <Button 
            onClick={handleFileUpload}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? 'Processing...' : 'Upload & Process'}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Our AI will automatically extract candidate information and organize it for you
          </p>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 text-blue-600 mx-auto mb-3" />
            <h4 className="font-medium mb-2">PDF Support</h4>
            <p className="text-sm text-gray-600">Extract from resume PDFs and job portal exports</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 text-green-600 mx-auto mb-3" />
            <h4 className="font-medium mb-2">Excel & CSV</h4>
            <p className="text-sm text-gray-600">Process spreadsheet data from various platforms</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 text-purple-600 mx-auto mb-3" />
            <h4 className="font-medium mb-2">DOC Files</h4>
            <p className="text-sm text-gray-600">Handle Word documents and text files</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderCandidateManagement = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Candidates & Clients</h1>
          <p className="text-gray-600">Manage candidate database and client relationships</p>
        </div>
        <div className="flex items-center rounded-md border overflow-hidden">
          <button onClick={() => setManagementTab('candidates')} className={`px-3 py-1 text-sm ${managementTab === 'candidates' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Candidates</button>
          <button onClick={() => setManagementTab('clients')} className={`px-3 py-1 text-sm ${managementTab === 'clients' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Clients</button>
        </div>
      </div>

      {managementTab === 'candidates' ? (
        <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Search & Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Input
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="md:col-span-2"
            />
            
            <Select value={filters.appliedPost} onValueChange={(value) => setFilters(prev => ({ ...prev, appliedPost: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Role / Applied Post" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                {facets.appliedPosts.map(ap => (
                  <SelectItem key={ap} value={ap}>{ap}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={filters.location} onValueChange={(value) => setFilters(prev => ({ ...prev, location: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Locations</SelectItem>
                {facets.locations.map(loc => (
                  <SelectItem key={loc} value={loc.toLowerCase()}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button onClick={resetFilters} variant="outline">
              Reset Filters
            </Button>
          </div>
          
          <div className="grid md:grid-cols-3 gap-4">
            <Select value={filters.skill} onValueChange={(v) => setFilters(prev => ({ ...prev, skill: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="Skill" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Skills</SelectItem>
                {facets.skills.map(sk => (
                  <SelectItem key={sk} value={sk.toLowerCase()}>{sk}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Min experience (years)"
              type="number"
              value={filters.experienceMin}
              onChange={(e) => setFilters(prev => ({ ...prev, experienceMin: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {currentDocument ? (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                    Candidates ({filteredData.length} of {(currentDocument as any).totalRecords})
              </span>
                  <Badge variant="secondary">{(currentDocument as any).fileName}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredData.length > 0 ? (
              <div className="space-y-4">
                    {filteredData.map((candidate: any) => (
                  <Card key={candidate.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <User className="h-5 w-5 text-gray-400" />
                            <h4 className="font-semibold text-lg">{candidate.name}</h4>
                            <Badge variant="outline">{candidate.designation}</Badge>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Mail className="h-4 w-4 text-gray-400" />
                                <span>{candidate.email}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Phone className="h-4 w-4 text-gray-400" />
                                <span>{candidate.phone}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <MapPin className="h-4 w-4 text-gray-400" />
                                <span>{candidate.location}</span>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <div className="flex items-center space-x-2">
                                <Briefcase className="h-4 w-4 text-gray-400" />
                                <span>{candidate.experience} years experience</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <DollarSign className="h-4 w-4 text-gray-400" />
                                <span>₹{candidate.ctc}L CTC</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Clock className="h-4 w-4 text-gray-400" />
                                <span>{candidate.noticePeriod} days notice</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-3">
                            <span className="text-sm font-medium text-gray-700">Skills: </span>
                            <span className="text-sm text-gray-600">{candidate.skills}</span>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2 ml-4">
                          <Button size="sm" variant="outline">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm">
                            Contact
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No candidates found</h3>
                <p className="text-gray-600">
                  {searchTerm || Object.values(filters).some(f => f) 
                    ? 'Try adjusting your search criteria' 
                    : 'Upload a document to get started'
                  }
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No documents uploaded</h3>
            <p className="text-gray-600 mb-6">Upload your first document to start managing candidates</p>
            <Button onClick={() => setCurrentView('candidate-sourcing')}>
              <Upload className="h-4 w-4 mr-2" />
              Upload Document
            </Button>
          </CardContent>
        </Card>
      )}
        </>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Add Client</CardTitle>
              <CardDescription>Track client organizations and contacts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <Input placeholder="Company name" value={newClient.company} onChange={(e) => setNewClient(prev => ({ ...prev, company: e.target.value }))} />
                <Input placeholder="Contact person" value={newClient.contact} onChange={(e) => setNewClient(prev => ({ ...prev, contact: e.target.value }))} />
                <Input placeholder="Email" value={newClient.email} onChange={(e) => setNewClient(prev => ({ ...prev, email: e.target.value }))} />
                <Input placeholder="Phone" value={newClient.phone} onChange={(e) => setNewClient(prev => ({ ...prev, phone: e.target.value }))} />
                <Select value={newClient.status} onValueChange={(v: any) => setNewClient(prev => ({ ...prev, status: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Prospect">Prospect</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => {
                  if (!newClient.company.trim() || !newClient.contact.trim()) { toast.error('Company and contact are required'); return; }
                  setClients(prev => [{ id: `c_${Date.now()}`, ...newClient }, ...prev]);
                  setNewClient({ company: '', contact: '', email: '', phone: '', status: 'Active' });
                  toast.success('Client added');
                }}>Add Client</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Clients</CardTitle>
              <CardDescription>Manage client organizations and contacts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {clients.length > 0 ? clients.map(c => (
                <div key={c.id} className="p-4 border rounded-lg flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium">{c.company}</h4>
                      <Badge variant="secondary">{c.status}</Badge>
                    </div>
                    <div className="text-sm text-gray-700">{c.contact}</div>
                    <div className="text-xs text-gray-600">{c.email} • {c.phone}</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" onClick={() => setClients(prev => prev.map(x => x.id === c.id ? { ...x, status: x.status === 'Active' ? 'Prospect' : 'Active' } : x))}>
                      {c.status === 'Active' ? 'Mark Prospect' : 'Mark Active'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setClients(prev => prev.filter(x => x.id !== c.id))}>Remove</Button>
                  </div>
                </div>
              )) : (
                <div className="text-sm text-gray-600">No clients added yet</div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );

  const renderInterviews = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Interview Management</h1>
          <p className="text-gray-600">Schedule and manage candidate interviews</p>
        </div>
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search by candidate or role"
            value={interviewSearch}
            onChange={(e) => setInterviewSearch(e.target.value)}
            className="w-64"
          />
          <Select value={interviewStatus} onValueChange={(v: any) => setInterviewStatus(v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Scheduled">Scheduled</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Schedule New Interview</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-5 gap-3">
          <Input
            placeholder="Candidate name"
            value={newInterview.candidateName}
            onChange={(e) => setNewInterview(prev => ({ ...prev, candidateName: e.target.value }))}
          />
          <Input
            placeholder="Role"
            value={newInterview.role}
            onChange={(e) => setNewInterview(prev => ({ ...prev, role: e.target.value }))}
          />
          <Input
            type="date"
            value={newInterview.date}
            onChange={(e) => setNewInterview(prev => ({ ...prev, date: e.target.value }))}
          />
          <Input
            type="time"
            value={newInterview.time}
            onChange={(e) => setNewInterview(prev => ({ ...prev, time: e.target.value }))}
          />
          <Select value={newInterview.mode} onValueChange={(v: 'Online' | 'Onsite' | 'Phone') => setNewInterview(prev => ({ ...prev, mode: v }))}>
            <SelectTrigger>
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Online">Online</SelectItem>
              <SelectItem value="Onsite">Onsite</SelectItem>
              <SelectItem value="Phone">Phone</SelectItem>
            </SelectContent>
          </Select>
          <div className="md:col-span-5 flex justify-end">
            <Button onClick={handleCreateInterview} disabled={creatingInterview}>
              {creatingInterview ? 'Scheduling...' : 'Schedule Interview'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length > 0 ? upcoming.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CalendarCheck className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium">{item.candidateName} • {item.role}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(item.dateTime).toLocaleString()} • {item.mode}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge>{item.status}</Badge>
                  <Button size="sm" variant="outline" onClick={() => markInterviewStatus(item.id, 'Completed')}>Mark Completed</Button>
                  <Button size="sm" variant="outline" onClick={() => markInterviewStatus(item.id, 'Cancelled')}>Cancel</Button>
                </div>
              </div>
            )) : (
              <div className="text-sm text-gray-600">No upcoming interviews</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Past</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {past.length > 0 ? past.map(item => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <div className="font-medium">{item.candidateName} • {item.role}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(item.dateTime).toLocaleString()} • {item.mode}
                    </div>
                  </div>
                </div>
                <Badge variant="secondary">{item.status}</Badge>
              </div>
            )) : (
              <div className="text-sm text-gray-600">No past interviews</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Notifications</h1>
        <p className="text-gray-600">Stay updated with candidate activities and system alerts</p>
      </div>
      
      <Card>
        <CardContent className="p-8 text-center">
          <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No new notifications</h3>
          <p className="text-gray-600">You're all caught up! New notifications will appear here.</p>
        </CardContent>
      </Card>
    </div>
  );

  const renderJobPosting = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Posting</h1>
          <p className="text-gray-600">Create and manage job postings across platforms</p>
        </div>
        <div className="flex items-center space-x-2">
          <Input placeholder="Search jobs" value={jobSearch} onChange={(e) => setJobSearch(e.target.value)} className="w-64" />
          <Select value={jobStatusFilter} onValueChange={(v: any) => setJobStatusFilter(v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Open">Open</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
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
            <Select value={newJob.employmentType} onValueChange={(v: any) => setNewJob(prev => ({ ...prev, employmentType: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="Employment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full-time">Full-time</SelectItem>
                <SelectItem value="Part-time">Part-time</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Remote">Remote</SelectItem>
              </SelectContent>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Min CTC (LPA)" value={newJob.salaryMin} onChange={(e) => setNewJob(prev => ({ ...prev, salaryMin: e.target.value }))} />
              <Input type="number" placeholder="Max CTC (LPA)" value={newJob.salaryMax} onChange={(e) => setNewJob(prev => ({ ...prev, salaryMax: e.target.value }))} />
            </div>
          </div>
          <Textarea placeholder="Job description, required skills, responsibilities" value={newJob.description} onChange={(e) => setNewJob(prev => ({ ...prev, description: e.target.value }))} rows={4} />

          <div className="space-y-2">
            <div className="text-sm font-medium">Post to Platforms</div>
            <div className="grid sm:grid-cols-3 gap-2">
              {AVAILABLE_PLATFORMS.map(p => {
                const selected = newJob.platforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    onClick={() => togglePlatform(p.id)}
                    className={`flex items-center justify-between w-full px-3 py-2 rounded-md border text-sm ${selected ? 'bg-blue-50 border-blue-300 text-blue-800' : 'hover:bg-gray-50 border-gray-200 text-gray-700'}`}
                  >
                    <span>{p.name}</span>
                    <Badge className={`text-xs ${p.tier === 'Paid' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                      {p.tier}
                    </Badge>
                  </button>
                );
              })}
            </div>
            {newJob.platforms.length > 0 && (
              <div className="text-xs text-gray-600">Selected: {newJob.platforms.map(id => AVAILABLE_PLATFORMS.find(p => p.id === id)?.name).filter(Boolean).join(', ')}</div>
            )}
          </div>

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
                {job.platforms && job.platforms.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {job.platforms.map(pid => {
                      const meta = AVAILABLE_PLATFORMS.find(p => p.id === pid);
                      if (!meta) return null;
                      return (
                        <Badge key={pid} className={`text-xs ${meta.tier === 'Paid' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                          {meta.name}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={job.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{job.status}</Badge>
                <Button size="sm" variant="outline" onClick={() => toggleJobStatus(job.id)}>{job.status === 'Open' ? 'Close' : 'Reopen'}</Button>
                <Button size="sm" variant="outline" onClick={() => startEditJob(job)}>Edit</Button>
                <Button size="sm" variant="outline" onClick={() => deleteJob(job.id)}>Delete</Button>
              </div>
            </div>
          )) : (
            <div className="text-sm text-gray-600">No job postings yet</div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
            <DialogDescription>Update job details and repost if needed</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid md:grid-cols-2 gap-3">
              <Input placeholder="Job title" value={editJob.title} onChange={(e) => setEditJob(prev => ({ ...prev, title: e.target.value }))} />
              <Input placeholder="Location" value={editJob.location} onChange={(e) => setEditJob(prev => ({ ...prev, location: e.target.value }))} />
              <Select value={editJob.employmentType} onValueChange={(v: any) => setEditJob(prev => ({ ...prev, employmentType: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Employment Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Remote">Remote</SelectItem>
                </SelectContent>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" placeholder="Min CTC (LPA)" value={editJob.salaryMin} onChange={(e) => setEditJob(prev => ({ ...prev, salaryMin: e.target.value }))} />
                <Input type="number" placeholder="Max CTC (LPA)" value={editJob.salaryMax} onChange={(e) => setEditJob(prev => ({ ...prev, salaryMax: e.target.value }))} />
              </div>
            </div>
            <Textarea placeholder="Job description, required skills, responsibilities" value={editJob.description} onChange={(e) => setEditJob(prev => ({ ...prev, description: e.target.value }))} rows={4} />

            <div className="space-y-2">
              <div className="text-sm font-medium">Post to Platforms</div>
              <div className="grid sm:grid-cols-3 gap-2">
                {AVAILABLE_PLATFORMS.map(p => {
                  const selected = editJob.platforms.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => toggleEditPlatform(p.id)}
                      className={`flex items-center justify-between w-full px-3 py-2 rounded-md border text-sm ${selected ? 'bg-blue-50 border-blue-300 text-blue-800' : 'hover:bg-gray-50 border-gray-200 text-gray-700'}`}
                    >
                      <span>{p.name}</span>
                      <Badge className={`text-xs ${p.tier === 'Paid' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                        {p.tier}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button onClick={saveEditJob}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );

  const renderSubscription = () => (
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
                  {p.features.map(f => (
                    <li key={f}>{f}</li>
                  ))}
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

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return renderDashboardHome();
      case 'candidate-sourcing':
        return renderCandidateSourcing();
      case 'management':
        return renderCandidateManagement();
      case 'interviews':
        return renderInterviews();
      case 'messages':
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
                            <button
                              onClick={() => setMessagesFilter('Applied')}
                              className={`px-3 py-1 text-sm ${messagesFilter === 'Applied' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}
                            >
                              Applied
                            </button>
                            <button
                              onClick={() => setMessagesFilter('Offered')}
                              className={`px-3 py-1 text-sm ${messagesFilter === 'Offered' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}
                            >
                              Offered
                            </button>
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
                {/* Chat navbar */}
                <div className="px-4 py-2 border-b flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button onClick={() => setMessagesViewMode('list')} className="p-1 hover:bg-gray-100 rounded-md"><ArrowLeft className="h-5 w-5" /></button>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        {selectedConversation ? selectedConversation.name.split(' ').map(p=>p[0]).slice(0,2).join('').toUpperCase() : 'C'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-semibold">
                        {selectedConversation ? selectedConversation.name : 'Conversation'}
          </div>
                      <div className="text-xs text-gray-500">
                        {selectedConversation?.role || ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {selectedConversation && (
                      <Badge className={`text-xs ${selectedConversation.status === 'Offered' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {selectedConversation.status}
                      </Badge>
                    )}
                    <button className="p-1 hover:bg-gray-100 rounded-md"><MoreVertical className="h-5 w-5" /></button>
                  </div>
                </div>
                {/* Chat messages with date separators */}
                <div className="flex-1 overflow-auto space-y-3 px-4 py-3">
                  {currentChat.length > 0 ? (
                    currentChat.map((m, idx) => {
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
                              <Avatar className="h-6 w-6 mr-2">
                                <AvatarFallback>{selectedConversation?.name?.[0] || 'C'}</AvatarFallback>
                              </Avatar>
                            )}
                            <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm ${m.from === 'recruiter' ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-900 rounded-bl-sm'}`}>
                              <div>{m.text}</div>
                              <div className={`text-[10px] mt-1 ${m.from === 'recruiter' ? 'text-blue-100' : 'text-gray-500'}`}>{formatTime(m.timestamp)}</div>
                            </div>
                            {m.from === 'recruiter' && (
                              <Avatar className="h-6 w-6 ml-2">
                                <AvatarFallback>R</AvatarFallback>
                              </Avatar>
                            )}
                          </div>
                        </div>
                      );
                    })
                  ) : (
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
      case 'notifications':
        return renderNotifications();
      case 'job-posting':
        return renderJobPosting();
      case 'subscription':
        return renderSubscription();
      case 'profile':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile</h1>
              <p className="text-gray-600">Your recruiter profile information</p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Personal Details</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">First Name</div>
                  <div className="font-medium">{profile.firstName || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Last Name</div>
                  <div className="font-medium">{profile.lastName || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Company</div>
                  <div className="font-medium">{profile.company || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Phone</div>
                  <div className="font-medium">{profile.phone || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">Role</div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{profile.role || '—'}</Badge>
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">Active Status</div>
                  <div className="font-medium">{profile.isActive ? 'Active' : 'Inactive'}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">Login Email</div>
                  <div className="font-medium">{user?.email || profile.email || '—'}</div>
                </div>
                <div>
                  <div className="text-gray-500">User ID</div>
                  <div className="font-medium break-all">{user?.id || '—'}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
              <p className="text-gray-600">Manage your account preferences</p>
            </div>
            <Card>
              <CardContent className="p-8 text-center">
                <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Account Settings</h3>
                <p className="text-gray-600 mb-4">Manage your account preferences</p>
                <Button>Coming Soon</Button>
              </CardContent>
            </Card>
          </div>
        );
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
      />
      <main className={`flex-1 p-6 overflow-auto`}>
        {renderView()}
      </main>
    </div>
  );
}