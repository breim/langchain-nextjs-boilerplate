# LangChain Next.js Boilerplate

A modern full-stack chat application built with Next.js that integrates with MCP (Model Context Protocol) servers and OpenAI's GPT models. Features include real-time conversations, AI agent capabilities, and secure user authentication.

## ✨ Features

- **🔐 Authentication**: Secure OAuth integration with Google and email-based authentication via NextAuth.js
- **💬 Real-time Chat**: Create and manage conversations with AI agents
- **🤖 AI Integration**: Powered by OpenAI's GPT-4o-mini with LangChain for advanced AI capabilities
- **🔧 MCP Integration**: Connect with external MCP servers for extended tool functionality
- **📱 Responsive Design**: Beautiful UI built with shadcn/ui and Tailwind CSS
- **🗃️ Database**: PostgreSQL with Prisma ORM for reliable data management
- **🐳 Docker Ready**: Containerized deployment support

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Authentication**: NextAuth.js with Google OAuth & Magic Links
- **Database**: PostgreSQL with Prisma ORM
- **AI/ML**: OpenAI API, LangChain
- **UI Components**: shadcn/ui + Tailwind CSS
- **Validation**: Zod + React Hook Form
- **Notifications**: Sonner (Toast)
- **Email**: Mailgun integration
- **Runtime**: Node.js 22

## 📋 Prerequisites

- Node.js 22.x or later
- PostgreSQL database
- OpenAI API key
- Google OAuth credentials (optional)
- Mailgun account (optional, for email authentication)

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd nextjs-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp example-env.env .env
   ```

   Edit `.env` and configure the following variables:

   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/database_name?schema=public"

   # Authentication
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-nextauth-secret"
   ENCRYPTION_KEY="your-32-character-encryption-key"

   # Google OAuth (optional)
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"

   # Email Service (optional)
   MAILGUN_API_KEY="your-mailgun-api-key"
   MAILGUN_DOMAIN="your-domain.com"

   # AI Services
   OPENAI_API_KEY="your-openai-api-key"

   # MCP Server
   MCP_SERVER_URL="http://localhost:3001"

   # Analytics (optional)
   NEXT_PUBLIC_GOOGLE_ANALYTICS_ID="your-ga-id"
   ```

4. **Set up the database**

   ```bash
   # Generate Prisma client
   npm run db:generate

   # Run database migrations
   npm run db:migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:3000`.

## 🧠 LangChain Architecture & Implementation

This application uses a robust LangChain-based architecture to manage AI conversations, memory, and external tools. The implementation is modular and scalable, organized into several layers:

### 📁 LangChain Architecture Structure

```
src/
├── services/           # Core service layer
│   ├── langchain-service.ts    # Main LangChain interface
│   └── mcp-service.ts          # MCP server communication
├── agents/            # Conversation agents
│   └── conversation-agent.ts   # Structured agent with tools
├── managers/          # State and resource managers
│   ├── conversation-manager.ts # Conversation orchestration
│   ├── memory-manager.ts       # Memory management
│   └── tool-manager.ts         # Tool cache and organization
├── tools/             # Tool loading and aggregation
│   ├── mcp-tool-loader.ts      # MCP → LangChain Tools conversion
│   └── tool-aggregator.ts      # Multi-source aggregation
└── actions/           # Next.js Server Actions
    └── conversation.ts         # Persistence actions
```

### 🔄 Execution Flow

#### 1. **Conversation Initialization**

```typescript
// 1. User starts conversation
User → /chat/new → createConversation()

// 2. System creates agent on demand
conversationManager.getOrCreateAgent(conversationId)
├── toolManager.getToolsForConversation() // Load MCP tools
├── memoryManager.getOrCreateMemory()     // Create memory buffer
└── new ConversationAgent(config)         // Instantiate agent
```

#### 2. **Message Processing**

```typescript
// Complete message flow
User Input → sendMessage() → langchainService.sendMessage()
├── conversationManager.executeMessage()
├── agent.execute(message)
│   ├── LangChain Agent Executor
│   ├── Tool Selection & Execution
│   ├── Memory Buffer Update
│   └── Response Generation
└── Database Persistence
```

#### 3. **Tool Management**

```typescript
// Dynamic tool loading
loadAllToolsForConversation()
├── loadMCPTools()
│   ├── mcpService.getTools()        // Fetch tools from MCP server
│   ├── convertMCPSchemaToZod()      // Convert schema to Zod
│   └── createMCPStructuredTool()    // Create LangChain StructuredTool
└── Future: loadDatabaseTools(), loadAPITools()
```

### 🧩 Core Components

#### **LangChain Service** (`langchain-service.ts`)

- **Purpose**: Main interface between application and LangChain
- **Responsibilities**:
  - Message orchestration
  - Agent error fallback
  - Unified interface for AI operations

```typescript
// Usage example
const response = await langchainService.sendMessage(conversationId, userMessage)
```

#### **Conversation Agent** (`conversation-agent.ts`)

- **Type**: LangChain `StructuredChatAgent`
- **Model**: GPT-4o-mini (configurable)
- **Capabilities**:
  - Structured tool execution
  - Context maintenance via memory
  - Multi-iteration processing

```typescript
// Agent configuration
const agent = new ConversationAgent({
  conversationId,
  tools: mcpTools + futureTools,
  memory: conversationSummaryBuffer,
  verbose: isDevelopment
})
```

#### **Memory Manager** (`memory-manager.ts`)

- **Type**: `BufferMemory` with `InMemoryChatMessageHistory`
- **Features**:
  - Conversation history persistence
  - Initialization with existing messages
  - Context summaries for agents

```typescript
// Persistent memory per conversation
const memory = new BufferMemory({
  chatHistory: new InMemoryChatMessageHistory(),
  memoryKey: 'chat_history',
  returnMessages: true
})
```

#### **MCP Tool Loader** (`mcp-tool-loader.ts`)

- **Function**: Bridge between MCP (Model Context Protocol) and LangChain
- **Process**:
  1. Fetch tools from MCP server
  2. Convert JSON schemas to Zod schemas
  3. Create LangChain-compatible `StructuredTool`
  4. Implement execution via HTTP calls

```typescript
// Automatic MCP tool conversion
const mcpTool = await mcpService.getTools()
const langchainTool = createMCPStructuredTool(mcpTool)
// Now agent can use the tool naturally
```

#### **Tool Aggregator** (`tool-aggregator.ts`)

- **Purpose**: Centralize tool loading from multiple sources
- **Extensibility**: Prepared to add:
  - Database tools
  - External APIs
  - Specific knowledge bases

### 🔧 Advanced Features

#### **Intelligent Caching**

- **Agents**: Cache by `conversationId` for reuse
- **Tools**: Optimized cache to avoid reloads
- **Memory**: In-memory persistence with automatic cleanup

#### **Error Handling & Fallback**

```typescript
// Robust fallback system
try {
  return await agent.execute(message)
} catch (error) {
  // Fallback to direct LLM response
  const summary = await memoryManager.getMemoryHistory(conversationId)
  return await llm.invoke([
    new HumanMessage(`Context: ${summary}\n\nUser: ${message}`)
  ])
}
```

#### **Debug & Monitoring**

```typescript
// Detailed debug information
const debugInfo = await langchainService.debugConversation(conversationId)
// Returns: hasAgent, hasMemory, hasTools, toolsCount, toolsNames, memoryBuffer
```

### 🚀 Extensibility

The architecture was designed for easy extension:

```typescript
// Adding new tool sources
export async function loadAllToolsForConversation() {
  const mcpTools = await loadMCPTools()
  const dbTools = await loadDatabaseTools() // Future
  const apiTools = await loadAPITools() // Future
  const kbTools = await loadKnowledgeBaseTools() // Future

  return { allTools: [...mcpTools, ...dbTools, ...apiTools, ...kbTools] }
}
```

### 📊 Performance & Scalability

- **Lazy Loading**: Agents created on demand
- **Resource Cleanup**: Automatic cleanup of unused resources
- **Memory Optimization**: Limited buffer for long conversations
- **Tool Caching**: Avoids unnecessary tool reloads

This implementation provides a solid foundation for conversational AI applications with extensive tool integration capabilities and sophisticated state management.

## 🐳 Docker Deployment

1. **Build the Docker image**

   ```bash
   docker build -t nextjs-mcp-chat .
   ```

2. **Run with Docker Compose (recommended)**

   ```yaml
   version: '3.8'
   services:
     app:
       build: .
       ports:
         - '3000:3000'
       environment:
         - DATABASE_URL=postgresql://user:password@db:5432/chatapp
         - NEXTAUTH_SECRET=your-secret
         - OPENAI_API_KEY=your-key
         # Add other environment variables
       depends_on:
         - db

     db:
       image: postgres:15
       environment:
         POSTGRES_DB: chatapp
         POSTGRES_USER: user
         POSTGRES_PASSWORD: password
       volumes:
         - postgres_data:/var/lib/postgresql/data

   volumes:
     postgres_data:
   ```

## 📚 Usage

### Creating Conversations

1. Navigate to `/chat`
2. Click "Start New Chat"
3. Enter a conversation title
4. Begin chatting with the AI agent

### Authentication

- Sign in with Google OAuth or email magic links
- User sessions are managed securely with NextAuth.js
- Privacy and Terms pages included for compliance

### MCP Integration

The application can connect to external MCP servers to extend AI capabilities:

- Configure `MCP_SERVER_URL` in your environment
- Available tools are dynamically loaded from the MCP server
- AI agents can use these tools during conversations

## 🔧 Development Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema changes to database
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio

# Code Quality
npm run lint         # Run ESLint
npm run format       # Check code formatting
npm run format:fix   # Fix code formatting
```

## 📁 Project Structure

```
src/
├── actions/           # Server actions for data mutations
├── agents/           # AI agent configurations and logic
├── app/              # Next.js app router pages
│   ├── auth/         # Authentication pages
│   ├── chat/         # Chat interface and conversation pages
│   └── api/          # API routes
├── components/       # Reusable UI components
│   └── ui/          # shadcn/ui components
├── lib/             # Utility libraries and configurations
├── managers/        # Business logic managers
├── schemas/         # Zod validation schemas
├── services/        # External service integrations
├── tools/           # MCP tool management
└── types/           # TypeScript type definitions

prisma/
├── schema.prisma    # Database schema
└── migrations/      # Database migration files
```

## 🔒 Security Features

- **Environment Variables**: Sensitive data secured via environment variables
- **Authentication**: Secure session management with NextAuth.js
- **Database**: SQL injection protection via Prisma ORM
- **CSRF Protection**: Built-in Next.js CSRF protection
- **Input Validation**: Server-side validation with Zod schemas

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 Code Style

This project follows strict coding standards:

- **TypeScript**: Strong typing throughout
- **ESLint + Prettier**: Automated code formatting and linting
- **Husky**: Pre-commit hooks for code quality
- **Conventions**: Consistent naming and file organization

## 🚨 Troubleshooting

### Common Issues

**Database Connection Errors**

- Verify PostgreSQL is running
- Check `DATABASE_URL` format and credentials
- Ensure database exists and is accessible

**Authentication Issues**

- Verify `NEXTAUTH_SECRET` is set and secure
- Check OAuth provider credentials
- Ensure `NEXTAUTH_URL` matches your domain

**MCP Server Connection**

- Verify MCP server is running on configured port
- Check `MCP_SERVER_URL` environment variable
- Review server logs for connection errors

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [NextAuth.js](https://next-auth.js.org/) - Authentication solution
- [Prisma](https://prisma.io/) - Database toolkit
- [LangChain](https://langchain.com/) - AI framework
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

---

Built with ❤️ using Next.js and modern web technologies.
