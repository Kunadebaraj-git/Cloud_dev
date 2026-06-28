export const servicesData = {
  ec2: {
    name: "Amazon EC2 (Elastic Compute Cloud)",
    category: "Compute",
    icon: "Server",
    summary: "Amazon EC2 provides scalable computing capacity in the AWS Cloud. It allows you to boot virtual servers, configure security and networking, and manage storage dynamically.",
    useCases: [
      "Hosting custom web applications and microservices.",
      "Running legacy applications that require specific OS configurations.",
      "High-performance computing (HPC) and batch processing workloads."
    ],
    pricing: "Pay-as-you-go based on instance type, CPU, memory, and duration (billed per second or hour). Options for Reserved Instances or Savings Plans.",
    whenToUse: "Use EC2 when you need full control over the underlying operating system, server configurations, or need to run persistent, stateful workloads.",
    bestPractices: [
      "Use Auto Scaling Groups to dynamically scale instances based on CPU or network load.",
      "Apply the principle of least privilege in Security Groups, restricting port access strictly to necessary IPs.",
      "Leverage IAM Roles instead of storing static AWS credentials on the instance."
    ],
    productionExample: "Netflix runs its video encoding and primary microservices infrastructure on thousands of Amazon EC2 instances.",
    interviewQuestions: [
      {
        question: "What is the difference between a Security Group and a Network ACL (NACL)?",
        answer: "Security Groups are stateful, applied at the instance level, and only support 'allow' rules. NACLs are stateless, applied at the subnet level, support both 'allow' and 'deny' rules, and process rules in numbered order."
      },
      {
        question: "What are the different EC2 pricing models?",
        answer: "On-Demand (flexible, highest cost), Reserved Instances (1-3 year commitment, up to 72% discount), Savings Plans (flexible spend commitment), Spot Instances (spare capacity, up to 90% discount but can be terminated with 2 min warning), and Dedicated Hosts."
      }
    ]
  },
  rds: {
    name: "Amazon RDS (Relational Database Service)",
    category: "Database",
    icon: "Database",
    summary: "Amazon RDS makes it easy to set up, operate, and scale relational databases (like MySQL, PostgreSQL, Aurora, Oracle, SQL Server) in the cloud with automated patching and backups.",
    useCases: [
      "Storing transactional, structured data for e-commerce, banking, and ERP applications.",
      "Running enterprise database workloads requiring high availability and automatic failover.",
      "Complex SQL querying and reporting workloads requiring ACID compliance."
    ],
    pricing: "Billed per hour of instance operation, database storage size, and data transfer rates. Multi-AZ deployments incur extra fees.",
    whenToUse: "Use RDS when you need a traditional relational database with schema enforcement, complex transactions, and relational queries, without the administrative overhead of managing the OS.",
    bestPractices: [
      "Enable Multi-AZ replication to ensure automatic failover and high availability in production.",
      "Implement Read Replicas to offload read-heavy query traffic from the primary master database.",
      "Keep the database in private subnets, allowing connections only from the application server security group."
    ],
    productionExample: "Airbnb uses Amazon RDS (specifically Aurora PostgreSQL) to store transactional user data and booking records securely.",
    interviewQuestions: [
      {
        question: "How does RDS Multi-AZ replication differ from Read Replicas?",
        answer: "Multi-AZ is synchronous replication to a standby instance in another AZ for high availability/failover (cannot be queried). Read Replicas are asynchronous replication used to scale read traffic (can be queried directly)."
      },
      {
        question: "What happens during an RDS failover?",
        answer: "AWS updates the DNS CNAME record of the RDS endpoint to point to the standby replica, automatically routing traffic there in about 60-120 seconds, with no code change required."
      }
    ]
  },
  dynamodb: {
    name: "Amazon DynamoDB",
    category: "Database",
    icon: "DatabaseZap",
    summary: "Amazon DynamoDB is a fully managed, serverless, NoSQL database designed to deliver single-digit millisecond latency at any scale. It supports document and key-value data structures.",
    useCases: [
      "Storing user sessions, shopping carts, and leaderboard metadata.",
      "High-throughput event logging, IoT telemetry, and real-time gaming profiles.",
      "Caching configuration and transaction states for serverless Lambda applications."
    ],
    pricing: "Pay-as-you-go based on read/write request units (On-Demand) or provisioned capacity (WCU/RCU). Billed per GB of storage used.",
    whenToUse: "Use DynamoDB for simple key-value lookups, high-throughput writes, serverless architectures, and use cases where relational JOINs are not required.",
    bestPractices: [
      "Design schemas around access patterns to query data with single table design using partition keys (PK) and sort keys (SK).",
      "Enable DynamoDB Streams to capture real-time write events and trigger Lambda functions.",
      "Use DynamoDB Accelerator (DAX) for microsecond caching on highly read-intensive keys."
    ],
    productionExample: "Amazon's retail platform uses DynamoDB to handle extreme scale events like Prime Day, processing trillions of requests per day.",
    interviewQuestions: [
      {
        question: "What is the difference between a Local Secondary Index (LSI) and a Global Secondary Index (GSI)?",
        answer: "An LSI shares the partition key of the base table but has a different sort key, and can only be created at table creation. A GSI can have a completely different partition key and sort key, and can be created or deleted at any time."
      },
      {
        question: "How does DynamoDB achieve consistent single-digit millisecond latency?",
        answer: "It hashes the partition key to determine the physical partition storing the data, routing the request directly to the storage node without scanning other records."
      }
    ]
  },
  lambda: {
    name: "AWS Lambda (Serverless Compute)",
    category: "Compute",
    icon: "Zap",
    summary: "AWS Lambda lets you run code without provisioning or managing servers. You pay only for the compute time you consume, scaled automatically based on requests.",
    useCases: [
      "Real-time file processing (e.g., resizing images uploaded to Amazon S3).",
      "Serverless API Backends using Amazon API Gateway.",
      "Automated tasks, scheduled cron jobs, and database cleaning scripts."
    ],
    pricing: "Billed based on the number of requests and duration (amount of memory allocated multiplied by execution time in milliseconds).",
    whenToUse: "Use Lambda for short-lived, event-driven compute workloads that execute in under 15 minutes, scale dynamically from zero, and require minimal OS maintenance.",
    bestPractices: [
      "Minimize package deployment sizes and optimize code execution to reduce cold start latency.",
      "Store database connection pools outside the handler function to reuse connections across executions.",
      "Set concurrency limits on Lambdas talking to relational databases to avoid overwhelming the database with connections."
    ],
    productionExample: "Bustle uses AWS Lambda to process billions of serverless requests daily, power its CMS, and dramatically lower infrastructure costs.",
    interviewQuestions: [
      {
        question: "What is a Lambda 'Cold Start' and how do you mitigate it?",
        answer: "A cold start is the latency when AWS initializes a new micro-container for a function that hasn't been run recently. Mitigate by minimizing dependencies, writing in lightweight languages (NodeJS/Python over Java), or using Provisioned Concurrency."
      },
      {
        question: "What is the maximum execution time limit for an AWS Lambda function?",
        answer: "The maximum execution timeout is 15 minutes. For longer-running workloads, you should use AWS Batch, ECS, or Step Functions to coordinate execution."
      }
    ]
  },
  s3: {
    name: "Amazon S3 (Simple Storage Service)",
    category: "Storage",
    icon: "HardDrive",
    summary: "Amazon S3 is an object storage service offering industry-leading scalability, data availability, security, and performance. It stores data as objects within buckets.",
    useCases: [
      "Hosting static website assets (HTML, CSS, JS, images, videos).",
      "Storing enterprise backups, database dumps, and historical archives.",
      "Data lake storage for analytics tools like Athena and Redshift."
    ],
    pricing: "Billed based on the volume of data stored (GB per month), request counts (PUT, GET, LIST), and data transfer out of AWS.",
    whenToUse: "Use S3 to store unstructured data like files, media assets, backups, logs, and document stores of virtually unlimited size.",
    bestPractices: [
      "Disable public access on buckets by default, using CloudFront OAC (Origin Access Control) or Pre-signed URLs for access.",
      "Enable S3 Versioning and Object Lock to protect against accidental deletes and ransomware.",
      "Configure Lifecycle Policies to transition infrequently accessed files to cheaper storage classes like S3 Glacier."
    ],
    productionExample: "Dropbox initially launched its infrastructure on Amazon S3 before building its own custom storage storage network.",
    interviewQuestions: [
      {
        question: "What is the consistency model of Amazon S3?",
        answer: "S3 offers strong read-after-write consistency for PUTs and DELETEs of objects in all AWS regions, meaning a read request immediately after a write will always return the newest data."
      },
      {
        question: "How do you secure data in transit and at rest in Amazon S3?",
        answer: "In transit: Enforce HTTPS using bucket policies (`aws:SecureTransport`). At rest: Use Server-Side Encryption (SSE-S3, SSE-KMS, or SSE-C) to encrypt objects before writing them to disk."
      }
    ]
  },
  cloudfront: {
    name: "Amazon CloudFront (Content Delivery Network)",
    category: "Networking",
    icon: "Globe",
    summary: "Amazon CloudFront is a fast content delivery network (CDN) service that securely delivers data, videos, applications, and APIs to customers globally with low latency and high transfer speeds.",
    useCases: [
      "Caching static assets (images, stylesheets, videos) at edge locations near users.",
      "Accelerating dynamic API delivery and web page requests globally.",
      "Securing websites by acting as the frontend entry point integrated with AWS WAF."
    ],
    pricing: "Billed based on data transfer out (GB) to the internet from edge locations, and HTTP/HTTPS request counts.",
    whenToUse: "Use CloudFront to speed up content delivery to a global audience, reduce load on backend servers, and shield origins from DDoS attacks.",
    bestPractices: [
      "Use Origin Access Control (OAC) to restrict S3 bucket access solely to CloudFront requests.",
      "Configure cache behaviors with appropriate TTLs (Time-To-Live) and query string forwarding parameters.",
      "Implement CloudFront Functions or Lambda@Edge to run lightweight logic (headers, redirects) closer to the end user."
    ],
    productionExample: "Hulu uses Amazon CloudFront to deliver high-quality video streams to millions of concurrent viewers with minimal buffering.",
    interviewQuestions: [
      {
        question: "What is the difference between Edge Locations, Regional Edge Caches, and Origins?",
        answer: "Edge Locations are local cache points globally. Regional Edge Caches lie between edge locations and origins, holding larger caches to avoid origin trips. Origins are the source servers (like S3 buckets or ALB) hosting the original content."
      },
      {
        question: "How do you invalidate cache files in CloudFront before the TTL expires?",
        answer: "Create a CloudFront Invalidation request specifying the file paths (e.g. `/index.html` or `/*`). Invalidations take effect in seconds across all edge locations but can incur costs if performed excessively."
      }
    ]
  },
  route53: {
    name: "Amazon Route 53",
    category: "Networking",
    icon: "Network",
    summary: "Amazon Route 53 is a highly available and scalable cloud Domain Name System (DNS) web service. It connects user queries to internet applications running on AWS or elsewhere.",
    useCases: [
      "Domain name registration and management.",
      "Routing domain traffic (e.g., example.com) to load balancers, CloudFront, or S3.",
      "Implementing global server load balancing (GSLB) and multi-region failover."
    ],
    pricing: "Billed per hosted zone per month, and per million queries processed. Geo-location and latency-based routing incur higher query rates.",
    whenToUse: "Use Route 53 for external and internal domain resolution, routing traffic based on policies (geo, latency, failover), and setting up health-checks for endpoints.",
    bestPractices: [
      "Use Alias records instead of standard CNAME records when pointing the root domain (zone apex) to AWS resources like ALBs or CloudFront.",
      "Configure active-passive failover using Route 53 Health Checks to redirect traffic to a backup site if the primary region crashes.",
      "Enable DNSSEC (Domain Name System Security Extensions) to prevent spoofing and man-in-the-middle attacks."
    ],
    productionExample: "Slack uses Route 53 to manage DNS and dynamically route client traffic to their nearest servers worldwide.",
    interviewQuestions: [
      {
        question: "What is the difference between a Route 53 Alias record and a CNAME record?",
        answer: "A CNAME maps one domain to another but cannot be used for the root domain (apex). An Alias record maps a domain directly to an AWS resource (like an ALB), can be used on the root domain, is free of charge for AWS queries, and auto-updates when resource IPs change."
      },
      {
        question: "Explain Latency Routing vs. Geolocation Routing.",
        answer: "Latency Routing routes traffic to the AWS region that provides the lowest network latency for the user. Geolocation Routing routes traffic based on the physical geographic location of the user (e.g. directing all European users to an EU server)."
      }
    ]
  },
  alb: {
    name: "AWS Application Load Balancer (ALB)",
    category: "Networking",
    icon: "Split",
    summary: "An Application Load Balancer operates at the request level (Layer 7), routing traffic to targets (EC2 instances, containers, IP addresses, Lambdas) based on the content of the request.",
    useCases: [
      "Distributing HTTP/HTTPS traffic across Auto Scaling groups of virtual servers.",
      "Routing requests based on path (e.g., /api/ vs /static/) or host headers.",
      "Securing APIs by terminating SSL/TLS certificates directly at the load balancer."
    ],
    pricing: "Billed per ALB-hour and Load Balancer Capacity Units (LCUs), which measure new connections, active connections, bandwidth, and rule evaluations.",
    whenToUse: "Use ALB for balancing HTTP/HTTPS web traffic, microservices/ECS containers, and when path-based or host-based request routing is required.",
    bestPractices: [
      "Run ALBs in at least two public subnets across different Availability Zones for high availability.",
      "Enable connection draining (deregistration delay) to allow active requests to finish before terminating instances.",
      "Configure target group health checks accurately with appropriate intervals to avoid routing traffic to dead nodes."
    ],
    productionExample: "Expedia uses ALBs to split millions of incoming hotel search queries across thousands of backend microservice containers.",
    interviewQuestions: [
      {
        question: "At which layer of the OSI model does the ALB operate, and how does it differ from a Network Load Balancer (NLB)?",
        answer: "ALB operates at Layer 7 (Application) and routes traffic based on HTTP headers, URLs, and cookies. NLB operates at Layer 4 (Transport) and routes TCP/UDP traffic based on IP protocol and ports, capable of handling millions of requests per second with ultra-low latency."
      },
      {
        question: "Can an ALB distribute traffic to instances in different regions?",
        answer: "No. An ALB can only distribute traffic to targets within its own AWS region, across multiple Availability Zones. For multi-region load balancing, you must use Route 53 or AWS Global Accelerator in front of multiple ALBs."
      }
    ]
  },
  redis: {
    name: "Amazon ElastiCache (Redis)",
    category: "Database",
    icon: "Zap",
    summary: "Amazon ElastiCache is a fully managed in-memory data store compatible with Redis. It provides sub-millisecond response times to power real-time applications and cache database queries.",
    useCases: [
      "Caching database query results to reduce load and latency.",
      "Storing session states, user profiles, and shopping carts.",
      "Powering real-time leaderboards, message queues, and pub/sub message brokers."
    ],
    pricing: "Billed hourly based on node instance sizes and the amount of cache storage allocated.",
    whenToUse: "Use Redis when your application requires ultra-fast (sub-millisecond) reads/writes of key-value data, session storage, or high-throughput temporary caches.",
    bestPractices: [
      "Implement cache-aside or write-through strategies to keep the cache and database synchronized.",
      "Set TTLs (Time-To-Live) on cached items to prevent stale data from lingering indefinitely.",
      "Run ElastiCache in a replication group across multiple AZs to ensure automatic failover and read scalability."
    ],
    productionExample: "Tinder uses ElastiCache Redis to cache geographic profiles and match recommendations, reducing database queries by 80%.",
    interviewQuestions: [
      {
        question: "Explain the difference between Cache-Aside and Write-Through caching patterns.",
        answer: "In Cache-Aside, the app queries the cache first; on a miss, it fetches from the DB and writes to the cache. In Write-Through, the app writes data directly to the cache, which then synchronously or asynchronously writes it to the database."
      },
      {
        question: "What is a 'cache stampede' (or thundering herd) and how do you prevent it?",
        answer: "A cache stampede occurs when a popular cache key expires, and thousands of concurrent requests attempt to fetch the data from the database simultaneously. Prevent this using locking (single request queries DB while others wait) or background pre-expiry updates."
      }
    ]
  },
  sns: {
    name: "Amazon Simple Notification Service (SNS)",
    category: "Application Integration",
    icon: "Bell",
    summary: "Amazon SNS is a fully managed pub/sub messaging service for both system-to-system (A2A) and system-to-person (A2P) communication, allowing pub/sub fanout to thousands of subscribers.",
    useCases: [
      "Fanning out event messages from one publisher (e.g. S3 upload) to multiple SQS queues.",
      "Sending transactional SMS alerts or push notifications to mobile devices.",
      "Delivering email notifications when system alarms or build errors are triggered."
    ],
    pricing: "Pay-as-you-go based on the number of notifications published and delivered, with different rates for SMS, Email, and HTTP endpoints.",
    whenToUse: "Use SNS when you need to broadcast a message to multiple systems, microservices, or people simultaneously, decoupling the message sender from the message receivers.",
    bestPractices: [
      "Use SNS topic subscription filter policies to filter messages and deliver only relevant data to specific subscribers.",
      "Enable Dead Letter Queues (DLQs) on SNS subscriptions to capture messages that fail to deliver to destination endpoints.",
      "Integrate SNS with AWS KMS to encrypt messages at rest in the topic."
    ],
    productionExample: "Pinterest uses SNS to dispatch millions of push notifications and email updates to user feeds when content is saved.",
    interviewQuestions: [
      {
        question: "What is the difference between Amazon SNS and Amazon SQS?",
        answer: "SNS is a pub/sub service (push model) where one message is sent to multiple subscribers. SQS is a queueing service (pull model) where one message is retrieved, processed, and deleted by a single consumer, ensuring point-to-point delivery."
      },
      {
        question: "What is SNS fanout?",
        answer: "SNS fanout is when a message published to an SNS topic is replicated and sent to multiple destinations, such as SQS queues, Lambda functions, and HTTP webhooks, in parallel."
      }
    ]
  },
  waf: {
    name: "AWS WAF & Shield (Firewall & DDoS Protection)",
    category: "Security",
    icon: "ShieldAlert",
    summary: "AWS WAF is a web application firewall that helps protect web applications and APIs from common exploits. AWS Shield provides managed Distributed Denial of Service (DDoS) protection.",
    useCases: [
      "Blocking common web attacks like SQL Injection, Cross-Site Scripting (XSS), and bot traffic.",
      "Rate-limiting client requests to protect endpoints from brute force and scraper bots.",
      "Defending web-facing ALBs, API Gateways, and CloudFront distributions from volumetric DDoS attacks."
    ],
    pricing: "WAF is billed based on web ACLs created, rules added per ACL, and million web requests processed. Shield Standard is free; Shield Advanced is a flat monthly enterprise fee.",
    whenToUse: "Use WAF and Shield in front of any public-facing ALB, CloudFront distribution, or API Gateway to block malicious traffic and prevent service outages.",
    bestPractices: [
      "Use AWS Managed Rulesets (IP reputation, Core rule set) for plug-and-play protection against common vulnerabilities.",
      "Deploy WAF rules in 'Count' mode first to test for false positives before switching rules to 'Block' mode.",
      "Enable Shield Advanced for proactive DDoS protection and access to the AWS DDoS Response Team (DRT)."
    ],
    productionExample: "Dow Jones uses AWS WAF to secure its news platforms against web application exploits and automated scraper spikes.",
    interviewQuestions: [
      {
        question: "How does AWS WAF filter traffic?",
        answer: "WAF inspects Layer 7 HTTP/HTTPS requests, checking headers, body, query strings, and IP addresses against a Web ACL. It then allows, blocks, counts, or challenges (CAPTCHA) the request."
      },
      {
        question: "What is the difference between AWS Shield Standard and AWS Shield Advanced?",
        answer: "Shield Standard protects against Layer 3/4 DDoS attacks at no extra cost. Shield Advanced offers comprehensive protection, covers costs incurred from scaling spikes, provides 24/7 specialist DRT support, and supports Layer 7 DDoS mitigation."
      }
    ]
  },
  github: {
    name: "GitHub & GitHub Actions",
    category: "DevOps",
    icon: "GitBranch",
    summary: "GitHub hosts git repositories and offers GitHub Actions to build, test, and deploy applications automatically through a custom YAML-defined CI/CD pipeline.",
    useCases: [
      "Storing source code, managing branches, and executing code reviews.",
      "Automating code quality checks, running unit tests, and compiling binaries.",
      "Building Docker images and triggering deployments to AWS on pull requests."
    ],
    pricing: "Free for public repos; per-user licensing for private repos. GitHub Actions provides free runtime minutes per month, charging per-minute thereafter.",
    whenToUse: "Use as the version control repository and core automation orchestrator for continuous integration (CI) and continuous delivery (CD) workflows.",
    bestPractices: [
      "Use branch protection rules to enforce status checks and peer approvals before code is merged into main.",
      "Encrypt all deployment credentials, keys, and API tokens as GitHub Secrets.",
      "Cache dependencies (like node_modules or docker layers) in workflows to speed up pipeline execution."
    ],
    productionExample: "Thousands of tech companies use GitHub Actions to run automated testing suites and deploy updates to AWS on every merge.",
    interviewQuestions: [
      {
        question: "What is the difference between Continuous Integration (CI) and Continuous Delivery (CD)?",
        answer: "CI is the practice of automating the building and testing of code changes frequently. CD extends this by automating the deployment of tested code to staging or production environments."
      },
      {
        question: "How do you securely connect GitHub Actions workflows to AWS?",
        answer: "Use OpenID Connect (OIDC) to authenticate with AWS using temporary, short-lived credentials via IAM Roles, avoiding the need to store long-lived AWS Access Keys in GitHub Secrets."
      }
    ]
  },
  docker: {
    name: "Docker Hub / Amazon ECR (Elastic Container Registry)",
    category: "DevOps",
    icon: "Container",
    summary: "Amazon ECR is a fully managed container registry that makes it easy to store, manage, share, and deploy container images securely, integrated with ECS, EKS, and Lambda.",
    useCases: [
      "Storing version-controlled Docker container images securely in the cloud.",
      "Scanning Docker images automatically for operating system vulnerabilities.",
      "Distributing base container configurations across global staging and production environments."
    ],
    pricing: "Billed based on data storage (GB per month) and data transfer out of ECR.",
    whenToUse: "Use ECR or Docker Hub when running containerized applications (on ECS, EKS, or App Runner) to store and retrieve your compiled Docker build images.",
    bestPractices: [
      "Enable 'Scan on Push' to check container images for security vulnerabilities as soon as they are uploaded.",
      "Implement lifecycle rules to automatically prune old or untagged container images to reduce storage costs.",
      "Restrict registry access policies using IAM, allowing pull permissions only to specific application compute nodes."
    ],
    productionExample: "Airbnb stores all microservice container images in ECR, which are pulled during auto-scaling events on their ECS clusters.",
    interviewQuestions: [
      {
        question: "What is a Docker image registry, and how does it relate to ECS?",
        answer: "A registry (like ECR) is a storage repository for compiled Docker images. When ECS deploys a service, it issues a request to the registry to pull the designated image tag, running it as a container."
      },
      {
        question: "What is the benefit of container image scanning in ECR?",
        answer: "It checks the package dependencies and libraries inside the Docker image against a database of Common Vulnerabilities and Exposures (CVEs), alerting developers to security flaws before deployment."
      }
    ]
  }
};
