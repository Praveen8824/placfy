import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize Supabase clients
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

// Create storage buckets on startup
async function initializeStorage() {
  const bucketName = 'make-fd26a29c-documents';
  const profilesBucketName = 'make-fd26a29c-profiles';
  
  try {
    const { data: buckets } = await supabase.storage.listBuckets();
    
    if (!buckets?.some(bucket => bucket.name === bucketName)) {
      await supabase.storage.createBucket(bucketName, { public: false });
      console.log(`Created bucket: ${bucketName}`);
    }
    
    if (!buckets?.some(bucket => bucket.name === profilesBucketName)) {
      await supabase.storage.createBucket(profilesBucketName, { public: false });
      console.log(`Created bucket: ${profilesBucketName}`);
    }
  } catch (error) {
    console.error('Error initializing storage:', error);
  }
}

// Initialize storage on startup
await initializeStorage();

// Auth middleware
async function requireAuth(c: any, next: any) {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  c.set('user', user);
  await next();
}

// Routes

// Create Demo User (for testing)
app.post('/make-server-fd26a29c/demo/create-user', async (c) => {
  try {
    const demoUser = {
      email: 'demo@placify.ai',
      password: 'demo123',
      firstName: 'Demo',
      lastName: 'User',
      phone: '+91 98765 43210',
      company: 'Placify Demo Corp',
      role: 'both',
      planId: 'both'
    };

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: demoUser.email,
      password: demoUser.password,
      user_metadata: {
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
        phone: demoUser.phone,
        company: demoUser.company,
        role: demoUser.role,
        planId: demoUser.planId
      },
      email_confirm: true
    });

    if (authError) {
      console.error('Demo user creation error:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store user data in KV store with active status
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      email: demoUser.email,
      firstName: demoUser.firstName,
      lastName: demoUser.lastName,
      phone: demoUser.phone,
      company: demoUser.company,
      role: demoUser.role,
      planId: demoUser.planId,
      isActive: true, // Demo user is pre-activated
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return c.json({ 
      success: true, 
      message: 'Demo user created successfully',
      credentials: {
        email: demoUser.email,
        password: demoUser.password
      }
    });

  } catch (error) {
    console.error('Demo user creation error:', error);
    return c.json({ error: 'Internal server error during demo user creation' }, 500);
  }
});

// User Signup
app.post('/make-server-fd26a29c/auth/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phone, 
      company, 
      role,
      planId 
    } = body;

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        firstName,
        lastName,
        phone,
        company,
        role,
        planId
      },
      email_confirm: true
    });

    if (authError) {
      console.error('Auth error during signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store additional user data in KV store
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      email,
      firstName,
      lastName,
      phone,
      company,
      role,
      planId,
      isActive: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return c.json({ 
      success: true, 
      userId: authData.user.id,
      message: 'User created successfully. Please complete payment to activate account.' 
    });

  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Get User by ID (for login verification)
app.get('/make-server-fd26a29c/auth/user/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    
    if (!userId) {
      return c.json({ error: 'User ID is required' }, 400);
    }
    
    // Get user data from KV store with timeout
    const userData = await Promise.race([
      kv.get(`user:${userId}`),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database timeout')), 10000)
      )
    ]);
    
    if (!userData) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    return c.json({
      success: true,
      user: userData
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    
    if (error.message === 'Database timeout') {
      return c.json({ error: 'Request timeout - please try again' }, 408);
    }
    
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get Plans
app.get('/make-server-fd26a29c/plans', async (c) => {
  try {
    const plans = [
      {
        id: 'recruiter',
        name: 'Recruiter Plan',
        description: 'AI-powered recruitment tools',
        price: 2999,
        features: [
          'Document Upload & Parsing',
          'Candidate Database',
          'Advanced Search & Filters',
          'Interview Scheduling',
          'Client Management',
          'Real-time Notifications'
        ],
        popular: false
      },
      {
        id: 'hr',
        name: 'HR Plan',
        description: 'Complete HR automation solution',
        price: 3499,
        features: [
          'Task Management (Jira-style)',
          'Employee Database',
          'Performance Tracking',
          'Attendance & Payroll',
          'Leave Management',
          'Compliance Tools'
        ],
        popular: false
      },
      {
        id: 'both',
        name: 'Combined Plan',
        description: 'Full workforce lifecycle management',
        price: 4999,
        features: [
          'All Recruiter Features',
          'All HR Features',
          'Advanced Analytics',
          'Custom Integrations',
          'Priority Support',
          'AI Recommendations'
        ],
        popular: true
      }
    ];
    
    return c.json({ plans });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return c.json({ error: 'Error fetching plans' }, 500);
  }
});

// Verify Payment
app.post('/make-server-fd26a29c/payment/verify', async (c) => {
  try {
    const { userId, paymentId, orderId, signature } = await c.req.json();
    
    // In a real implementation, you would verify the payment with Razorpay
    // For this demo, we'll simulate successful payment verification
    
    // Update user status to active
    const userData = await kv.get(`user:${userId}`);
    if (userData) {
      userData.isActive = true;
      userData.paymentId = paymentId;
      userData.paymentDate = new Date().toISOString();
      userData.updatedAt = new Date().toISOString();
      
      await kv.set(`user:${userId}`, userData);
      
      // Update Supabase Auth user metadata
      await supabase.auth.admin.updateUserById(userId, {
        user_metadata: {
          ...userData,
          isActive: true
        }
      });
    }
    
    return c.json({ 
      success: true, 
      message: 'Payment verified and account activated' 
    });
    
  } catch (error) {
    console.error('Payment verification error:', error);
    return c.json({ error: 'Payment verification failed' }, 500);
  }
});

// Get User Profile (with auth required)
app.get('/make-server-fd26a29c/user/profile', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData) {
      return c.json({ error: 'User profile not found' }, 404);
    }
    
    return c.json({ success: true, user: userData });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Error fetching profile' }, 500);
  }
});

// Upload Document (Recruiter)
app.post('/make-server-fd26a29c/recruiter/upload', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData?.role?.includes('recruiter')) {
      return c.json({ error: 'Access denied. Recruiter role required.' }, 403);
    }
    
    // For demo purposes, simulate document processing
    const uploadId = crypto.randomUUID();
    const processedData = {
      id: uploadId,
      userId: user.id,
      fileName: 'demo-candidates.csv',
      uploadDate: new Date().toISOString(),
      status: 'processed',
      totalRecords: 25,
      data: generateMockCandidateData()
    };
    
    await kv.set(`document:${uploadId}`, processedData);
    
    return c.json({
      success: true,
      document: processedData
    });
    
  } catch (error) {
    console.error('Document upload error:', error);
    return c.json({ error: 'Document upload failed' }, 500);
  }
});

// Get Documents (Recruiter)
app.get('/make-server-fd26a29c/recruiter/documents', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData?.role?.includes('recruiter')) {
      return c.json({ error: 'Access denied. Recruiter role required.' }, 403);
    }
    
    const documents = await kv.getByPrefix(`document:`);
    const userDocuments = documents.filter(doc => doc.value.userId === user.id);
    
    return c.json({ documents: userDocuments.map(doc => doc.value) });
    
  } catch (error) {
    console.error('Error fetching documents:', error);
    return c.json({ error: 'Error fetching documents' }, 500);
  }
});

// Create Task (HR)
app.post('/make-server-fd26a29c/hr/tasks', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData?.role?.includes('hr')) {
      return c.json({ error: 'Access denied. HR role required.' }, 403);
    }
    
    const body = await c.req.json();
    const taskId = crypto.randomUUID();
    
    const task = {
      id: taskId,
      userId: user.id,
      title: body.title,
      description: body.description,
      assignee: body.assignee,
      priority: body.priority || 'medium',
      status: 'todo',
      dueDate: body.dueDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`task:${taskId}`, task);
    
    return c.json({ success: true, task });
    
  } catch (error) {
    console.error('Task creation error:', error);
    return c.json({ error: 'Task creation failed' }, 500);
  }
});

// Get Tasks (HR)
app.get('/make-server-fd26a29c/hr/tasks', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData?.role?.includes('hr')) {
      return c.json({ error: 'Access denied. HR role required.' }, 403);
    }
    
    const tasks = await kv.getByPrefix(`task:`);
    const userTasks = tasks.filter(task => task.value.userId === user.id);
    
    return c.json({ tasks: userTasks.map(task => task.value) });
    
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return c.json({ error: 'Error fetching tasks' }, 500);
  }
});

// Helper function to generate mock candidate data (smaller dataset for faster response)
function generateMockCandidateData() {
  const skills = ['Python', 'JavaScript', 'React', 'Node.js', 'Java', 'SQL', 'AWS', 'Docker'];
  const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai'];
  const designations = ['Software Engineer', 'Senior Developer', 'Full Stack Developer', 'Backend Developer', 'Frontend Developer'];
  
  return Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    name: `Candidate ${i + 1}`,
    email: `candidate${i + 1}@email.com`,
    phone: `+91 98765${String(i + 10000).slice(-5)}`,
    designation: designations[i % designations.length],
    experience: Math.floor(Math.random() * 10) + 1,
    location: locations[i % locations.length],
    ctc: Math.floor(Math.random() * 20) + 5,
    expectedCtc: Math.floor(Math.random() * 25) + 8,
    skills: skills.slice(0, Math.floor(Math.random() * 4) + 2).join(', '),
    noticePeriod: Math.floor(Math.random() * 90) + 15
  }));
}

serve(app.fetch);