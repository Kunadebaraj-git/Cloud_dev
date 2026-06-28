export const scenariosData = {
  netflix: {
    id: "netflix",
    name: "Deploy Netflix Microservices",
    theme: {
      primary: "#E50914",
      glow: "rgba(229, 9, 20, 0.4)",
      accent: "#E50914"
    },
    description: "A media-streaming architecture optimized for low-latency delivery. Heavy usage of Amazon CloudFront CDNs, S3 asset buckets, auto-scaling ECS containers, and active Redis caching.",
    nodes: [
      // Developers & CI/CD (Left Side)
      { id: "dev", name: "Developer Workstation", type: "dev", serviceKey: "github", x: 60, y: 70 },
      { id: "github", name: "GitHub Repository", type: "service", serviceKey: "github", x: 60, y: 170 },
      { id: "github_actions", name: "GitHub Actions CI/CD", type: "service", serviceKey: "github", x: 60, y: 270 },
      { id: "ecr", name: "Amazon ECR Registry", type: "service", serviceKey: "docker", x: 60, y: 370 },

      // DNS & Client Entrance
      { id: "route53", name: "Amazon Route 53", type: "dns", serviceKey: "route53", x: 220, y: 70 },
      { id: "cloudfront", name: "CloudFront CDN", type: "service", serviceKey: "cloudfront", x: 380, y: 70 },
      { id: "s3_media", name: "S3 Video Storage", type: "service", serviceKey: "s3", x: 540, y: 70 },
      { id: "lambda_resize", name: "Lambda Resize Video", type: "service", serviceKey: "lambda", x: 700, y: 70 },

      // Firewall & Load Balancer
      { id: "waf", name: "AWS WAF Firewall", type: "service", serviceKey: "waf", x: 220, y: 200 },
      { id: "alb", name: "Application Load Balancer", type: "service", serviceKey: "alb", x: 360, y: 200 },

      // Auto Scaling Cluster (Visual Group)
      { id: "ecs_cluster", name: "ECS Auto Scaling Group (Microservices)", type: "boundary", isBoundary: true, x: 480, y: 150, w: 220, h: 260 },
      { id: "ecs_1", name: "ECS Container A", type: "service", serviceKey: "ec2", x: 530, y: 180, scaleGroup: "ecs" },
      { id: "ecs_2", name: "ECS Container B", type: "service", serviceKey: "ec2", x: 530, y: 250, scaleGroup: "ecs" },
      { id: "ecs_3", name: "ECS Container C", type: "service", serviceKey: "ec2", x: 530, y: 320, scaleGroup: "ecs" },
      { id: "ecs_4", name: "ECS Container D (Scaled)", type: "service", serviceKey: "ec2", x: 530, y: 390, scaleGroup: "ecs", isDynamicScale: true, hidden: true },

      // Caching & Database
      { id: "redis", name: "ElastiCache Redis", type: "service", serviceKey: "redis", x: 780, y: 200 },
      { id: "rds", name: "Aurora RDS Database", type: "service", serviceKey: "rds", x: 900, y: 280 },

      // Notification Decoupling
      { id: "sns", name: "Amazon SNS Topic", type: "service", serviceKey: "sns", x: 780, y: 350 },
      { id: "slack", name: "Slack Alerts", type: "notification", serviceKey: "sns", x: 920, y: 380 },
      { id: "email", name: "Email Ops Notification", type: "notification", serviceKey: "sns", x: 920, y: 440 }
    ],
    connections: [
      { from: "dev", to: "github", label: "Git Push", animated: true },
      { from: "github", to: "github_actions", label: "Webhook Trigger", animated: true },
      { from: "github_actions", to: "ecr", label: "Push Docker Image", animated: true },
      
      { from: "route53", to: "cloudfront", label: "Resolve static.netflix.com", animated: true },
      { from: "cloudfront", to: "s3_media", label: "Cache Origin Request", animated: true },
      { from: "s3_media", to: "lambda_resize", label: "ObjectCreated Event", animated: true },
      { from: "lambda_resize", to: "s3_media", label: "Write Resized Media", animated: true },

      { from: "route53", to: "waf", label: "Resolve api.netflix.com", animated: true },
      { from: "waf", to: "alb", label: "Allowed HTTPS Traffic", animated: true },
      { from: "alb", to: "ecs_1", label: "Route Request A", animated: true },
      { from: "alb", to: "ecs_2", label: "Route Request B", animated: true },
      { from: "alb", to: "ecs_3", label: "Route Request C", animated: true },
      { from: "alb", to: "ecs_4", label: "Scale-up Traffic", animated: true, isDynamicScale: true, hidden: true },

      { from: "ecs_1", to: "redis", label: "Cache Read/Write", animated: true },
      { from: "ecs_2", to: "redis", label: "Cache Read/Write", animated: true },
      { from: "ecs_3", to: "redis", label: "Cache Read/Write", animated: true },
      { from: "ecs_4", to: "redis", label: "Cache Read/Write", animated: true, isDynamicScale: true, hidden: true },
      
      { from: "redis", to: "rds", label: "Cache Miss Queries", animated: true },
      { from: "ecs_1", to: "sns", label: "Deployment Event", animated: true },
      { from: "sns", to: "slack", label: "Slack Webhook", animated: true },
      { from: "sns", to: "email", label: "SMTP Email", animated: true }
    ]
  },
  banking: {
    id: "banking",
    name: "Secure Retail Banking System",
    theme: {
      primary: "#10B981", // Emerald green / banking blue green
      glow: "rgba(16, 185, 129, 0.4)",
      accent: "#059669"
    },
    description: "Strict isolation in virtual private clouds (VPCs). Features dynamic load balancing, Multi-AZ high availability deployments, secrets injection, and automatic database master failover.",
    nodes: [
      // Developer flow
      { id: "dev", name: "Developer", type: "dev", serviceKey: "github", x: 60, y: 70 },
      { id: "github", name: "GitHub", type: "service", serviceKey: "github", x: 60, y: 170 },
      { id: "github_actions", name: "GitHub Actions", type: "service", serviceKey: "github", x: 60, y: 270 },

      // Core Networking Entry
      { id: "route53", name: "Route 53 DNS", type: "dns", serviceKey: "route53", x: 200, y: 70 },
      { id: "waf", name: "WAF & Shield", type: "service", serviceKey: "waf", x: 340, y: 70 },
      { id: "igw", name: "Internet Gateway (IGW)", type: "gateway", serviceKey: "route53", x: 480, y: 70 },

      // VPC (Visual Outer Boundary)
      { id: "vpc", name: "Virtual Private Cloud (VPC 10.0.0.0/16)", type: "boundary", isBoundary: true, x: 200, y: 140, w: 760, h: 360 },

      // Public Subnet (ALB lives here)
      { id: "public_subnet", name: "Public Subnet (DMZ)", type: "boundary", isBoundary: true, x: 220, y: 180, w: 160, h: 290 },
      { id: "alb", name: "Secure ALB", type: "service", serviceKey: "alb", x: 300, y: 280, subnet: "public" },

      // AZ 1 Boundary
      { id: "az_1", name: "Availability Zone 1 (Primary)", type: "boundary", isBoundary: true, x: 410, y: 180, w: 250, h: 290 },
      
      // Private Subnet 1 (Compute)
      { id: "private_subnet_1", name: "Private App Subnet 1", type: "boundary", isBoundary: true, x: 420, y: 210, w: 230, h: 120 },
      { id: "ec2_1", name: "Bank Server AZ-1", type: "service", serviceKey: "ec2", x: 480, y: 255, az: 1, subnet: "private" },
      { id: "secrets_manager", name: "Secrets Manager", type: "service", serviceKey: "redis", x: 580, y: 255, az: 1, subnet: "private" },

      // Database Subnet 1 (DB Master)
      { id: "db_subnet_1", name: "DB Subnet 1", type: "boundary", isBoundary: true, x: 420, y: 350, w: 230, h: 100 },
      { id: "rds_primary", name: "RDS Primary (Master)", type: "service", serviceKey: "rds", x: 530, y: 390, az: 1, subnet: "database" },

      // AZ 2 Boundary
      { id: "az_2", name: "Availability Zone 2 (Standby)", type: "boundary", isBoundary: true, x: 690, y: 180, w: 250, h: 290 },

      // Private Subnet 2 (Compute)
      { id: "private_subnet_2", name: "Private App Subnet 2", type: "boundary", isBoundary: true, x: 700, y: 210, w: 230, h: 120 },
      { id: "ec2_2", name: "Bank Server AZ-2", type: "service", serviceKey: "ec2", x: 760, y: 255, az: 2, subnet: "private" },
      { id: "redis_cache", name: "ElastiCache Cache", type: "service", serviceKey: "redis", x: 860, y: 255, az: 2, subnet: "private" },

      // Database Subnet 2 (DB Standby)
      { id: "db_subnet_2", name: "DB Subnet 2", type: "boundary", isBoundary: true, x: 700, y: 350, w: 230, h: 100 },
      { id: "rds_standby", name: "RDS Standby (Replica)", type: "service", serviceKey: "rds", x: 810, y: 390, az: 2, subnet: "database" }
    ],
    connections: [
      { from: "dev", to: "github", label: "Commit Code", animated: true },
      { from: "github", to: "github_actions", label: "CI Testing", animated: true },
      { from: "route53", to: "waf", label: "DNS Resolve", animated: true },
      { from: "waf", to: "igw", label: "Inspect Requests", animated: true },
      { from: "igw", to: "alb", label: "Inbound HTTP", animated: true },
      
      { from: "alb", to: "ec2_1", label: "Route Request A", animated: true },
      { from: "alb", to: "ec2_2", label: "Route Request B", animated: true },

      { from: "ec2_1", to: "secrets_manager", label: "Fetch DB Creds", animated: true },
      { from: "ec2_2", to: "redis_cache", label: "Query Cache", animated: true },
      
      { from: "ec2_1", to: "rds_primary", label: "SQL Queries (Active)", animated: true },
      { from: "ec2_2", to: "rds_primary", label: "SQL Queries (Active)", animated: true },
      
      { from: "rds_primary", to: "rds_standby", label: "Sync Replication", animated: true }
    ]
  },
  chatbot: {
    id: "chatbot",
    name: "Deploy serverless AI Chatbot",
    theme: {
      primary: "#A855F7", // Purple theme
      glow: "rgba(168, 85, 247, 0.4)",
      accent: "#7E22CE"
    },
    description: "Fully serverless event-driven architecture designed to support high concurrent chatbot queries. Integrates API Gateways, multi-purpose Lambda compute nodes, SQS buffering pipelines, and DynamoDB.",
    nodes: [
      // Developer Flow
      { id: "dev", name: "Developer Hub", type: "dev", serviceKey: "github", x: 60, y: 70 },
      { id: "github", name: "GitHub Code", type: "service", serviceKey: "github", x: 60, y: 170 },
      { id: "github_actions", name: "GitHub Actions CI", type: "service", serviceKey: "github", x: 60, y: 270 },

      // Entry
      { id: "route53", name: "Route 53", type: "dns", serviceKey: "route53", x: 220, y: 70 },
      { id: "client", name: "Chatbot Web App", type: "dev", serviceKey: "cloudfront", x: 380, y: 70 },
      { id: "api_gateway", name: "API Gateway", type: "service", serviceKey: "cloudfront", x: 540, y: 70 },

      // Serverless Lambdas
      { id: "lambda_auth", name: "Lambda: Authenticate", type: "service", serviceKey: "lambda", x: 420, y: 180 },
      { id: "lambda_chat", name: "Lambda: Chat Handler", type: "service", serviceKey: "lambda", x: 580, y: 180 },
      { id: "s3_uploads", name: "S3 Chat Uploads", type: "service", serviceKey: "s3", x: 420, y: 290 },
      { id: "lambda_image", name: "Lambda: Process File", type: "service", serviceKey: "lambda", x: 420, y: 390 },

      // Message Queueing & Processing
      { id: "sqs_queue", name: "SQS Buffer Queue", type: "service", serviceKey: "sns", x: 740, y: 180 },
      { id: "lambda_worker", name: "Lambda: Batch LLM Sync", type: "service", serviceKey: "lambda", x: 740, y: 290 },

      // Databases
      { id: "dynamodb", name: "DynamoDB (Sessions)", type: "service", serviceKey: "dynamodb", x: 900, y: 215 },
      
      // Notification
      { id: "sns", name: "Amazon SNS Success", type: "service", serviceKey: "sns", x: 900, y: 330 },
      { id: "sms_admin", name: "SMS Admins", type: "notification", serviceKey: "sns", x: 900, y: 440 }
    ],
    connections: [
      { from: "dev", to: "github", label: "Push Changes", animated: true },
      { from: "github", to: "github_actions", label: "Run CI Tests", animated: true },

      { from: "route53", to: "client", label: "DNS Resolution", animated: true },
      { from: "client", to: "api_gateway", label: "HTTPS POST /chat", animated: true },
      
      { from: "api_gateway", to: "lambda_auth", label: "Auth Check", animated: true },
      { from: "api_gateway", to: "lambda_chat", label: "Process Prompt", animated: true },
      
      { from: "lambda_chat", to: "s3_uploads", label: "Write Image Attachments", animated: true },
      { from: "s3_uploads", to: "lambda_image", label: "S3 Event Invoke", animated: true },
      { from: "lambda_image", to: "s3_uploads", label: "Store Thumbs", animated: true },

      { from: "lambda_chat", to: "sqs_queue", label: "Buffer LLM Tasks", animated: true },
      { from: "sqs_queue", to: "lambda_worker", label: "Poll Message Block", animated: true },
      
      { from: "lambda_worker", to: "dynamodb", label: "Store Conversational State", animated: true },
      { from: "lambda_chat", to: "dynamodb", label: "Read Session History", animated: true },

      { from: "lambda_worker", to: "sns", label: "Job Complete", animated: true },
      { from: "sns", to: "sms_admin", label: "SMS Broadcast", animated: true }
    ]
  }
};
