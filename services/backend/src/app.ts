import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req: Request, _res: Response, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Mock data for demo (will use database in Phase 2)
interface Service {
  id: number;
  name: string;
  description: string;
  category: string;
  image?: string;
  price?: string;
  rating?: number;
  vendor?: string;
}

let services: Service[] = [
  {
    id: 1,
    name: 'Microservices Architecture',
    description: 'Scalable design pattern for distributed systems',
    category: 'Architecture',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop&q=80',
    price: '$499/mo',
    rating: 4.8,
    vendor: 'Enterprise Solutions'
  },
  {
    id: 2,
    name: 'Docker Containers',
    description: 'Lightweight virtualization for modern applications',
    category: 'DevOps',
    image: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=600&h=400&fit=crop&q=80',
    price: 'Free',
    rating: 4.9,
    vendor: 'Docker Inc'
  },
  {
    id: 3,
    name: 'Kubernetes',
    description: 'Container orchestration at scale',
    category: 'DevOps',
    image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&h=400&fit=crop&q=80',
    price: '$0',
    rating: 4.7,
    vendor: 'CNCF'
  },
  {
    id: 4,
    name: 'AWS EKS',
    description: 'Managed Kubernetes service on AWS',
    category: 'Cloud',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop&q=80',
    price: '$0.10/hr',
    rating: 4.6,
    vendor: 'Amazon Web Services'
  }
];

// Health check endpoint (critical for Kubernetes)
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    service: 'platform-hub-api',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Get all services
app.get('/api/items', (_req: Request, res: Response) => {
  console.log(`Retrieved ${services.length} services`);
  res.status(200).json({ 
    items: services, 
    count: services.length 
  });
});

// Get service by ID
app.get('/api/items/:id', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid service ID' });
  }
  
  const service = services.find(s => s.id === id);
  
  if (!service) {
    console.log(`Service not found: ${id}`);
    return res.status(404).json({ error: 'Service not found' });
  }
  
  console.log(`Retrieved service: ${service.name}`);
  res.status(200).json(service);
});

// Create new service
app.post('/api/items', (req: Request, res: Response) => {
  const { name, description, category } = req.body;
  
  if (!name || !description || !category) {
    return res.status(400).json({ error: 'Missing required fields: name, description, category' });
  }
  
  const newService: Service = {
    id: services.length + 1,
    name,
    description,
    category,
    rating: 4.5,
    vendor: 'Platform Team'
  };
  
  services.push(newService);
  console.log(`Created new service: ${newService.name}`, newService);
  
  res.status(201).json({ 
    message: 'Service created successfully', 
    item: newService 
  });
});

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    message: 'Platform Hub API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      services: '/api/items',
      serviceById: '/api/items/:id'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Platform Hub API running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;

