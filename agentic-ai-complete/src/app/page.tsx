'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  MessageSquare, 
  FolderOpen, 
  Globe, 
  Settings, 
  Database,
  Bot,
  Key,
  Link2,
  Terminal,
  FileCode,
  ChevronLeft,
  ChevronRight,
  Plus,
  Send,
  Trash2,
  Edit,
  RefreshCw,
  Folder,
  File,
  FileText,
  Image as ImageIcon,
  Code,
  Play,
  Download,
  Check,
  X,
  AlertCircle,
  Loader2,
  Moon,
  Sun,
  Zap,
  Server,
  Cpu,
  Copy,
  MoreVertical,
  Search,
  Upload,
  FolderPlus,
  FilePlus,
  Home,
  Sparkles,
  Webhook,
  MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Types
interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  title?: string;
  messages: Message[];
  createdAt: string;
}

interface Provider {
  id: string;
  name: string;
  displayName?: string;
  type: string;
  baseUrl?: string;
  isActive: boolean;
}

interface Model {
  id: string;
  name: string;
  displayName?: string;
  providerId: string;
  contextWindow: number;
  isActive: boolean;
}

interface Agent {
  id: string;
  name: string;
  description?: string;
  systemPrompt?: string;
  isActive: boolean;
  temperature: number;
  maxTokens: number;
}

interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  size?: number;
  extension?: string;
  children?: FileNode[];
}

interface Connector {
  id: string;
  name: string;
  type: 'telegram' | 'discord' | 'slack';
  isActive: boolean;
  guildId?: string;
  channelId?: string;
}

interface GeneratedApp {
  id: string;
  name: string;
  language: string;
  framework?: string;
  description?: string;
  status: string;
  code?: Record<string, string>;
  structure?: FileNode[];
}

// Sidebar navigation items
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'files', label: 'Files', icon: FolderOpen },
  { id: 'browser', label: 'Browser', icon: Globe },
  { id: 'providers', label: 'Providers', icon: Key },
  { id: 'gateways', label: 'Gateways', icon: Server },
  { id: 'connectors', label: 'Connectors', icon: Link2 },
  { id: 'generator', label: 'Generator', icon: FileCode },
  { id: 'settings', label: 'Settings', icon: Settings },
];

// Main Page Component
export default function AgenticAISystem() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(true);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'chat':
        return <ChatView />;
      case 'files':
        return <FilesView />;
      case 'browser':
        return <BrowserView />;
      case 'providers':
        return <ProvidersView />;
      case 'gateways':
        return <GatewaysView />;
      case 'connectors':
        return <ConnectorsView />;
      case 'generator':
        return <GeneratorView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  if (!mounted) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside 
        className={`flex flex-col border-r bg-muted/30 transition-all duration-300 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <Bot className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">Agent AI</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="ml-auto"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2">
          {navItems.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? 'secondary' : 'ghost'}
              className={`w-full justify-start ${sidebarCollapsed ? 'px-3' : 'px-4'}`}
              onClick={() => setActiveTab(item.id)}
            >
              <item.icon className="h-4 w-4" />
              {!sidebarCollapsed && <span className="ml-3">{item.label}</span>}
            </Button>
          ))}
        </nav>

        {/* Theme Toggle */}
        <div className="border-t p-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-full"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <div className="h-full overflow-auto p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

// Dashboard View
function DashboardView() {
  const [stats, setStats] = useState({
    conversations: 0,
    providers: 0,
    files: 0,
    generatedApps: 0,
  });

  useEffect(() => {
    // Fetch stats
    Promise.all([
      fetch('/api/conversations').then(r => r.json()),
      fetch('/api/providers').then(r => r.json()),
      fetch('/api/files').then(r => r.json()),
      fetch('/api/generator').then(r => r.json()),
    ]).then(([conv, prov, files, apps]) => {
      setStats({
        conversations: conv.data?.length || 0,
        providers: prov.data?.length || 0,
        files: files.data?.length || 0,
        generatedApps: apps.data?.length || 0,
      });
    }).catch(console.error);
  }, []);

  const statCards = [
    { label: 'Conversations', value: stats.conversations, icon: MessageCircle, color: 'text-blue-500' },
    { label: 'Providers', value: stats.providers, icon: Key, color: 'text-green-500' },
    { label: 'Files', value: stats.files, icon: Folder, color: 'text-yellow-500' },
    { label: 'Generated Apps', value: stats.generatedApps, icon: FileCode, color: 'text-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to your Agentic AI System</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button variant="outline" className="justify-start">
              <Plus className="mr-2 h-4 w-4" />
              New Conversation
            </Button>
            <Button variant="outline" className="justify-start">
              <Key className="mr-2 h-4 w-4" />
              Add Provider
            </Button>
            <Button variant="outline" className="justify-start">
              <FileCode className="mr-2 h-4 w-4" />
              Generate App
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Database</span>
              <Badge variant="outline" className="bg-green-500/10 text-green-500">
                <Check className="mr-1 h-3 w-3" /> Connected
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">AI Service</span>
              <Badge variant="outline" className="bg-green-500/10 text-green-500">
                <Check className="mr-1 h-3 w-3" /> Active
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">File System</span>
              <Badge variant="outline" className="bg-green-500/10 text-green-500">
                <Check className="mr-1 h-3 w-3" /> Accessible
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Chat View
function ChatView() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [streamingContent, setStreamingContent] = useState('');

  useEffect(() => {
    fetchConversations();
    fetchProviders();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    }
  }, [activeConversation]);

  useEffect(() => {
    if (selectedProvider) {
      fetchModels(selectedProvider);
    }
  }, [selectedProvider]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      const data = await res.json();
      setConversations(data.data || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const res = await fetch(`/api/conversations?id=${conversationId}`);
      const data = await res.json();
      setMessages(data.data?.messages || []);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const fetchProviders = async () => {
    try {
      const res = await fetch('/api/providers');
      const data = await res.json();
      setProviders(data.data || []);
      if (data.data?.length > 0) {
        setSelectedProvider(data.data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch providers:', error);
    }
  };

  const fetchModels = async (providerId: string) => {
    try {
      const res = await fetch(`/api/models?providerId=${providerId}`);
      const data = await res.json();
      setModels(data.data || []);
      if (data.data?.length > 0) {
        setSelectedModel(data.data[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch models:', error);
    }
  };

  const createNewConversation = async () => {
    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Chat' }),
      });
      const data = await res.json();
      if (data.success) {
        setConversations([data.data, ...conversations]);
        setActiveConversation(data.data.id);
        setMessages([]);
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);
    setStreamingContent('');

    // Add user message immediately
    const tempUserMsg: Message = {
      id: 'temp-user',
      role: 'user',
      content: userMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          conversationId: activeConversation,
          providerId: selectedProvider,
          modelId: selectedModel,
          stream: true,
        }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No reader available');

      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullContent += data.content;
                setStreamingContent(fullContent);
              }
              if (data.done && data.conversationId) {
                if (!activeConversation) {
                  setActiveConversation(data.conversationId);
                  fetchConversations();
                }
              }
            } catch {
              // Ignore parse errors
            }
          }
        }
      }

      // Add assistant message
      const assistantMsg: Message = {
        id: 'temp-assistant',
        role: 'assistant',
        content: fullContent,
        createdAt: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setStreamingContent('');
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteConversation = async (id: string) => {
    try {
      await fetch(`/api/conversations?id=${id}`, { method: 'DELETE' });
      setConversations(conversations.filter(c => c.id !== id));
      if (activeConversation === id) {
        setActiveConversation(null);
        setMessages([]);
      }
      toast.success('Conversation deleted');
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] gap-4">
      {/* Conversations Sidebar */}
      <div className="w-64 flex flex-col border rounded-lg bg-muted/30">
        <div className="p-4 border-b">
          <Button onClick={createNewConversation} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted ${
                  activeConversation === conv.id ? 'bg-muted' : ''
                }`}
                onClick={() => setActiveConversation(conv.id)}
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate text-sm">{conv.title || 'Untitled'}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(conv.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col border rounded-lg">
        {/* Model Selection */}
        <div className="flex items-center gap-4 p-4 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <Label className="text-sm">Provider:</Label>
            <Select value={selectedProvider} onValueChange={setSelectedProvider}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Select provider" />
              </SelectTrigger>
              <SelectContent>
                {providers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.displayName || p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Label className="text-sm">Model:</Label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent>
                {models.map((m) => (
                  <SelectItem key={m.id} value={m.id}>{m.displayName || m.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <ReactMarkdown
                        components={{
                          code({ className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || '');
                            return match ? (
                              <SyntaxHighlighter
                                style={oneDark}
                                language={match[1]}
                                PreTag="div"
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            {streamingContent && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg p-4 bg-muted">
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{streamingContent}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="p-4 border-t">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="min-h-[60px] flex-1 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

// Files View
function FilesView() {
  const [files, setFiles] = useState<FileNode[]>([]);
  const [currentPath, setCurrentPath] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [newFileDialog, setNewFileDialog] = useState(false);
  const [newDirDialog, setNewDirDialog] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetchFiles();
  }, [currentPath]);

  const fetchFiles = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/files?action=list&path=${currentPath}`);
      const data = await res.json();
      setFiles(data.data || []);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const readFile = async (path: string) => {
    try {
      const res = await fetch(`/api/files?action=read&path=${path}`);
      const data = await res.json();
      if (data.success) {
        setFileContent(data.data.content);
        setSelectedFile(path);
      }
    } catch (error) {
      console.error('Failed to read file:', error);
    }
  };

  const createFile = async () => {
    if (!newName.trim()) return;
    try {
      const path = currentPath ? `${currentPath}/${newName}` : newName;
      await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'write', path, content: '' }),
      });
      setNewFileDialog(false);
      setNewName('');
      fetchFiles();
      toast.success('File created');
    } catch (error) {
      console.error('Failed to create file:', error);
    }
  };

  const createDirectory = async () => {
    if (!newName.trim()) return;
    try {
      const path = currentPath ? `${currentPath}/${newName}` : newName;
      await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mkdir', path }),
      });
      setNewDirDialog(false);
      setNewName('');
      fetchFiles();
      toast.success('Directory created');
    } catch (error) {
      console.error('Failed to create directory:', error);
    }
  };

  const deleteFile = async (path: string) => {
    try {
      await fetch(`/api/files?path=${path}`, { method: 'DELETE' });
      fetchFiles();
      if (selectedFile === path) {
        setSelectedFile(null);
        setFileContent('');
      }
      toast.success('Deleted successfully');
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const saveFile = async () => {
    if (!selectedFile) return;
    try {
      await fetch('/api/files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'write', path: selectedFile, content: fileContent }),
      });
      toast.success('File saved');
    } catch (error) {
      console.error('Failed to save file:', error);
    }
  };

  const navigateTo = (path: string, isDirectory: boolean) => {
    if (isDirectory) {
      setCurrentPath(path);
      setSelectedFile(null);
      setFileContent('');
    } else {
      readFile(path);
    }
  };

  const goUp = () => {
    const parts = currentPath.split('/');
    parts.pop();
    setCurrentPath(parts.join('/'));
  };

  const getFileIcon = (file: FileNode) => {
    if (file.type === 'directory') return <Folder className="h-4 w-4 text-yellow-500" />;
    const ext = file.extension?.toLowerCase();
    if (['js', 'jsx', 'ts', 'tsx'].includes(ext || '')) return <Code className="h-4 w-4 text-blue-500" />;
    if (['py'].includes(ext || '')) return <Code className="h-4 w-4 text-green-500" />;
    if (['md', 'txt'].includes(ext || '')) return <FileText className="h-4 w-4 text-gray-500" />;
    if (['png', 'jpg', 'jpeg', 'gif'].includes(ext || '')) return <ImageIcon className="h-4 w-4 text-purple-500" />;
    return <File className="h-4 w-4" />;
  };

  const searchFiles = async () => {
    if (!searchQuery.trim()) {
      fetchFiles();
      return;
    }
    try {
      const res = await fetch(`/api/files?action=search&query=${searchQuery}&path=${currentPath}`);
      const data = await res.json();
      setFiles(data.data || []);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] gap-4">
      {/* File Browser */}
      <div className="w-1/2 flex flex-col border rounded-lg">
        <div className="p-4 border-b bg-muted/30 space-y-4">
          {/* Toolbar */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goUp} disabled={!currentPath}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1 flex items-center gap-2 bg-background rounded-md border px-3 py-1">
              <Folder className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">/{currentPath || 'root'}</span>
            </div>
            <Button variant="outline" size="icon" onClick={() => setNewFileDialog(true)}>
              <FilePlus className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => setNewDirDialog(true)}>
              <FolderPlus className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Search */}
          <div className="flex gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search files..."
              onKeyDown={(e) => e.key === 'Enter' && searchFiles()}
            />
            <Button variant="outline" size="icon" onClick={searchFiles}>
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : files.length === 0 ? (
              <div className="text-center text-muted-foreground p-8">No files found</div>
            ) : (
              <div className="space-y-1">
                {files.map((file) => (
                  <div
                    key={file.path}
                    className={`flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-muted ${
                      selectedFile === file.path ? 'bg-muted' : ''
                    }`}
                    onClick={() => navigateTo(file.path, file.type === 'directory')}
                  >
                    {getFileIcon(file)}
                    <span className="flex-1 truncate text-sm">{file.name}</span>
                    {file.size && (
                      <span className="text-xs text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => navigateTo(file.path, file.type === 'directory')}>
                          {file.type === 'directory' ? 'Open' : 'View'}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={() => deleteFile(file.path)}
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* File Editor */}
      <div className="w-1/2 flex flex-col border rounded-lg">
        <div className="p-4 border-b bg-muted/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="text-sm font-medium">{selectedFile || 'No file selected'}</span>
          </div>
          {selectedFile && (
            <Button variant="outline" size="sm" onClick={saveFile}>
              <Save className="mr-2 h-4 w-4" />
              Save
            </Button>
          )}
        </div>
        <div className="flex-1">
          {selectedFile ? (
            <Textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              className="h-full rounded-none border-0 font-mono text-sm"
              placeholder="File content..."
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              Select a file to view or edit
            </div>
          )}
        </div>
      </div>

      {/* New File Dialog */}
      <Dialog open={newFileDialog} onOpenChange={setNewFileDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New File</DialogTitle>
          </DialogHeader>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="filename.txt"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFileDialog(false)}>Cancel</Button>
            <Button onClick={createFile}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Directory Dialog */}
      <Dialog open={newDirDialog} onOpenChange={setNewDirDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Directory</DialogTitle>
          </DialogHeader>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="directory-name"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewDirDialog(false)}>Cancel</Button>
            <Button onClick={createDirectory}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Browser View
function BrowserView() {
  const [url, setUrl] = useState('');
  const [screenshot, setScreenshot] = useState('');
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const navigate = async () => {
    if (!url.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/browser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'navigate', url }),
      });
      const data = await res.json();
      if (data.success) {
        setSessionId(data.data.sessionId);
        toast.success('Navigated successfully');
      }
    } catch (error) {
      console.error('Navigation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const takeScreenshot = async () => {
    if (!sessionId) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/browser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'screenshot', sessionId }),
      });
      const data = await res.json();
      if (data.success) {
        setScreenshot(data.data.screenshot);
        toast.success('Screenshot captured');
      }
    } catch (error) {
      console.error('Screenshot failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const scrapeContent = async () => {
    if (!sessionId) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/browser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'scrape', sessionId }),
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.data.content);
        toast.success('Content scraped');
      }
    } catch (error) {
      console.error('Scraping failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Browser Automation</h1>
        <p className="text-muted-foreground">Control web browsers for automation tasks</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Browser Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1"
            />
            <Button onClick={navigate} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Navigate'}
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={takeScreenshot} disabled={!sessionId || isLoading}>
              <ImageIcon className="mr-2 h-4 w-4" />
              Screenshot
            </Button>
            <Button variant="outline" onClick={scrapeContent} disabled={!sessionId || isLoading}>
              <FileText className="mr-2 h-4 w-4" />
              Scrape Content
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Screenshot</CardTitle>
          </CardHeader>
          <CardContent>
            {screenshot ? (
              <img src={screenshot} alt="Screenshot" className="w-full rounded border" />
            ) : (
              <div className="aspect-video bg-muted rounded flex items-center justify-center text-muted-foreground">
                No screenshot captured
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Scraped Content</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              {content ? (
                <pre className="text-xs whitespace-pre-wrap">{content}</pre>
              ) : (
                <div className="text-muted-foreground text-center py-8">
                  No content scraped
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Providers View
function ProvidersView() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    type: 'openai' as string,
    baseUrl: '',
    apiKey: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [provRes, modelRes] = await Promise.all([
          fetch('/api/providers'),
          fetch('/api/models'),
        ]);
        const provData = await provRes.json();
        const modelData = await modelRes.json();
        setProviders(provData.data || []);
        setModels(modelData.data || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async () => {
    try {
      const url = editingProvider
        ? `/api/providers?id=${editingProvider.id}`
        : '/api/providers';
      const method = editingProvider ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        fetchProviders();
        fetchModels();
        setIsAddDialogOpen(false);
        setEditingProvider(null);
        setFormData({ name: '', displayName: '', type: 'openai', baseUrl: '', apiKey: '' });
        toast.success(editingProvider ? 'Provider updated' : 'Provider created');
      }
    } catch (error) {
      console.error('Failed to save provider:', error);
    }
  };

  const deleteProvider = async (id: string) => {
    try {
      await fetch(`/api/providers?id=${id}`, { method: 'DELETE' });
      fetchProviders();
      toast.success('Provider deleted');
    } catch (error) {
      console.error('Failed to delete provider:', error);
    }
  };

  const testConnection = async (id: string) => {
    try {
      const res = await fetch(`/api/providers?id=${id}`, { method: 'PATCH' });
      const data = await res.json();
      if (data.success) {
        toast.success('Connection successful');
      } else {
        toast.error(data.message || 'Connection failed');
      }
    } catch (error) {
      console.error('Test failed:', error);
      toast.error('Connection test failed');
    }
  };

  const openEditDialog = (provider: Provider) => {
    setEditingProvider(provider);
    setFormData({
      name: provider.name,
      displayName: provider.displayName || '',
      type: provider.type,
      baseUrl: provider.baseUrl || '',
      apiKey: '',
    });
    setIsAddDialogOpen(true);
  };

  const providerTypes = [
    { value: 'openai', label: 'OpenAI' },
    { value: 'anthropic', label: 'Anthropic' },
    { value: 'google', label: 'Google Gemini' },
    { value: 'mistral', label: 'Mistral AI' },
    { value: 'openrouter', label: 'OpenRouter' },
    { value: 'custom', label: 'Custom' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Providers</h1>
          <p className="text-muted-foreground">Configure LLM providers and API keys</p>
        </div>
        <Button onClick={() => {
          setEditingProvider(null);
          setFormData({ name: '', displayName: '', type: 'openai', baseUrl: '', apiKey: '' });
          setIsAddDialogOpen(true);
        }}>
          <Plus className="mr-2 h-4 w-4" />
          Add Provider
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {providers.map((provider) => (
          <Card key={provider.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{provider.displayName || provider.name}</CardTitle>
                <Badge variant={provider.isActive ? 'default' : 'secondary'}>
                  {provider.type}
                </Badge>
              </div>
              <CardDescription>{provider.baseUrl || 'Default endpoint'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm text-muted-foreground">Available Models</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {models
                    .filter((m) => m.providerId === provider.id)
                    .slice(0, 3)
                    .map((model) => (
                      <Badge key={model.id} variant="outline" className="text-xs">
                        {model.displayName || model.name}
                      </Badge>
                    ))}
                  {models.filter((m) => m.providerId === provider.id).length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{models.filter((m) => m.providerId === provider.id).length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => testConnection(provider.id)}>
                  <Zap className="mr-1 h-3 w-3" />
                  Test
                </Button>
                <Button variant="outline" size="sm" onClick={() => openEditDialog(provider)}>
                  <Edit className="mr-1 h-3 w-3" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => deleteProvider(provider.id)}>
                  <Trash2 className="mr-1 h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProvider ? 'Edit Provider' : 'Add Provider'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Provider Type</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {providerTypes.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="my-provider"
              />
            </div>
            <div>
              <Label>Display Name</Label>
              <Input
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                placeholder="My Provider"
              />
            </div>
            {formData.type === 'custom' && (
              <div>
                <Label>Base URL</Label>
                <Input
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  placeholder="https://api.example.com/v1"
                />
              </div>
            )}
            <div>
              <Label>API Key</Label>
              <Input
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                placeholder="sk-..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>{editingProvider ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Gateways View
function GatewaysView() {
  const [gateways, setGateways] = useState<any[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    baseUrl: '',
    authType: 'bearer',
    rateLimitRpm: 60,
    timeout: 30000,
  });

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/gateways');
        const data = await res.json();
        setGateways(data.data || []);
      } catch (error) {
        console.error('Failed to fetch gateways:', error);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/gateways', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        fetchGateways();
        setIsAddDialogOpen(false);
        setFormData({ name: '', baseUrl: '', authType: 'bearer', rateLimitRpm: 60, timeout: 30000 });
        toast.success('Gateway created');
      }
    } catch (error) {
      console.error('Failed to create gateway:', error);
    }
  };

  const deleteGateway = async (id: string) => {
    try {
      await fetch(`/api/gateways?id=${id}`, { method: 'DELETE' });
      fetchGateways();
      toast.success('Gateway deleted');
    } catch (error) {
      console.error('Failed to delete gateway:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gateways</h1>
          <p className="text-muted-foreground">Configure API gateways and proxies</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Gateway
        </Button>
      </div>

      <div className="grid gap-4">
        {gateways.map((gateway) => (
          <Card key={gateway.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{gateway.name}</CardTitle>
                <Badge variant={gateway.isActive ? 'default' : 'secondary'}>
                  {gateway.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <CardDescription>{gateway.baseUrl}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>Rate Limit: {gateway.rateLimitRpm || 'Unlimited'} RPM</span>
                <span>Timeout: {(gateway.timeout || 30000) / 1000}s</span>
                <span>Auth: {gateway.authType || 'None'}</span>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => deleteGateway(gateway.id)}>
                  <Trash2 className="mr-1 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Gateway</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="my-gateway"
              />
            </div>
            <div>
              <Label>Base URL</Label>
              <Input
                value={formData.baseUrl}
                onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                placeholder="https://api.example.com"
              />
            </div>
            <div>
              <Label>Auth Type</Label>
              <Select value={formData.authType} onValueChange={(v) => setFormData({ ...formData, authType: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bearer">Bearer Token</SelectItem>
                  <SelectItem value="api_key">API Key</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Rate Limit (RPM)</Label>
              <Input
                type="number"
                value={formData.rateLimitRpm}
                onChange={(e) => setFormData({ ...formData, rateLimitRpm: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Connectors View
function ConnectorsView() {
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'telegram' as 'telegram' | 'discord' | 'slack',
    botToken: '',
    guildId: '',
    channelId: '',
  });

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/connectors');
        const data = await res.json();
        setConnectors(data.data || []);
      } catch (error) {
        console.error('Failed to fetch connectors:', error);
      }
    }
    loadData();
  }, []);

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/connectors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        fetchConnectors();
        setIsAddDialogOpen(false);
        setFormData({ name: '', type: 'telegram', botToken: '', guildId: '', channelId: '' });
        toast.success('Connector created');
      }
    } catch (error) {
      console.error('Failed to create connector:', error);
    }
  };

  const toggleConnector = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/connectors?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      });
      fetchConnectors();
    } catch (error) {
      console.error('Failed to toggle connector:', error);
    }
  };

  const deleteConnector = async (id: string) => {
    try {
      await fetch(`/api/connectors?id=${id}`, { method: 'DELETE' });
      fetchConnectors();
      toast.success('Connector deleted');
    } catch (error) {
      console.error('Failed to delete connector:', error);
    }
  };

  const getConnectorIcon = (type: string) => {
    switch (type) {
      case 'telegram': return <MessageCircle className="h-5 w-5" />;
      case 'discord': return <MessageSquare className="h-5 w-5" />;
      case 'slack': return <Webhook className="h-5 w-5" />;
      default: return <Link2 className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Connectors</h1>
          <p className="text-muted-foreground">Connect to external platforms</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Connector
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {connectors.map((connector) => (
          <Card key={connector.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getConnectorIcon(connector.type)}
                  <CardTitle className="text-lg">{connector.name}</CardTitle>
                </div>
                <Switch
                  checked={connector.isActive}
                  onCheckedChange={(checked) => toggleConnector(connector.id, checked)}
                />
              </div>
              <CardDescription className="capitalize">{connector.type}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                {connector.guildId && <div>Guild: {connector.guildId}</div>}
                {connector.channelId && <div>Channel: {connector.channelId}</div>}
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => deleteConnector(connector.id)}>
                  <Trash2 className="mr-1 h-3 w-3" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Connector</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Connector Type</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v as typeof formData.type })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="telegram">Telegram</SelectItem>
                  <SelectItem value="discord">Discord</SelectItem>
                  <SelectItem value="slack">Slack</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="My Connector"
              />
            </div>
            <div>
              <Label>Bot Token</Label>
              <Input
                type="password"
                value={formData.botToken}
                onChange={(e) => setFormData({ ...formData, botToken: e.target.value })}
                placeholder="Enter bot token"
              />
            </div>
            {formData.type === 'discord' && (
              <>
                <div>
                  <Label>Guild ID</Label>
                  <Input
                    value={formData.guildId}
                    onChange={(e) => setFormData({ ...formData, guildId: e.target.value })}
                    placeholder="123456789"
                  />
                </div>
                <div>
                  <Label>Channel ID</Label>
                  <Input
                    value={formData.channelId}
                    onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
                    placeholder="123456789"
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Generator View
function GeneratorView() {
  const [apps, setApps] = useState<GeneratedApp[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedApp, setSelectedApp] = useState<GeneratedApp | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    language: 'python' as string,
    framework: '',
    description: '',
    prompt: '',
  });

  const languages = [
    { value: 'python', label: 'Python', frameworks: ['fastapi', 'flask', 'django', 'cli'] },
    { value: 'javascript', label: 'JavaScript', frameworks: ['express', 'react', 'vue'] },
    { value: 'typescript', label: 'TypeScript', frameworks: ['express', 'nextjs', 'nest'] },
    { value: 'go', label: 'Go', frameworks: ['gin', 'echo', 'fiber'] },
    { value: 'rust', label: 'Rust', frameworks: ['actix', 'axum', 'rocket'] },
    { value: 'java', label: 'Java', frameworks: ['spring', 'quarkus'] },
    { value: 'csharp', label: 'C#', frameworks: ['aspnet'] },
  ];

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/generator');
        const data = await res.json();
        setApps(data.data || []);
      } catch (error) {
        console.error('Failed to fetch apps:', error);
      }
    }
    loadData();
  }, []);

  const handleGenerate = async () => {
    if (!formData.name || !formData.prompt) {
      toast.error('Name and prompt are required');
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch('/api/generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        fetchApps();
        setFormData({ name: '', language: 'python', framework: '', description: '', prompt: '' });
        toast.success('App generation started');
      }
    } catch (error) {
      console.error('Failed to generate app:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteApp = async (id: string) => {
    try {
      await fetch(`/api/generator?id=${id}`, { method: 'DELETE' });
      fetchApps();
      if (selectedApp?.id === id) setSelectedApp(null);
      toast.success('App deleted');
    } catch (error) {
      console.error('Failed to delete app:', error);
    }
  };

  const downloadApp = (app: GeneratedApp) => {
    if (!app.code) return;
    
    // Create a simple text representation of the code
    const content = Object.entries(app.code)
      .map(([path, code]) => `// File: ${path}\n${code}`)
      .join('\n\n---\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${app.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedLanguage = languages.find(l => l.value === formData.language);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Application Generator</h1>
        <p className="text-muted-foreground">Generate applications in multiple languages</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Generator Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate New App
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>App Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="my-awesome-app"
              />
            </div>
            <div>
              <Label>Language</Label>
              <Select value={formData.language} onValueChange={(v) => setFormData({ ...formData, language: v, framework: '' })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Framework</Label>
              <Select value={formData.framework} onValueChange={(v) => setFormData({ ...formData, framework: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select framework (optional)" />
                </SelectTrigger>
                <SelectContent>
                  {selectedLanguage?.frameworks.map((fw) => (
                    <SelectItem key={fw} value={fw}>{fw}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what your app should do..."
                rows={2}
              />
            </div>
            <div>
              <Label>Generation Prompt</Label>
              <Textarea
                value={formData.prompt}
                onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                placeholder="Create a REST API with user authentication..."
                rows={4}
              />
            </div>
            <Button onClick={handleGenerate} disabled={isGenerating} className="w-full">
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Generate App
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Apps List */}
        <Card>
          <CardHeader>
            <CardTitle>Generated Apps</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {apps.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No apps generated yet
                </div>
              ) : (
                <div className="space-y-2">
                  {apps.map((app) => (
                    <div
                      key={app.id}
                      className={`flex items-center justify-between p-3 rounded-md border cursor-pointer hover:bg-muted ${
                        selectedApp?.id === app.id ? 'bg-muted' : ''
                      }`}
                      onClick={() => setSelectedApp(app)}
                    >
                      <div className="flex items-center gap-3">
                        <FileCode className="h-5 w-5 text-primary" />
                        <div>
                          <div className="font-medium">{app.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {app.language} {app.framework && `• ${app.framework}`}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={
                          app.status === 'completed' ? 'default' :
                          app.status === 'generating' ? 'secondary' :
                          app.status === 'failed' ? 'destructive' : 'outline'
                        }>
                          {app.status}
                        </Badge>
                        {app.status === 'completed' && (
                          <Button variant="ghost" size="icon" onClick={(e) => {
                            e.stopPropagation();
                            downloadApp(app);
                          }}>
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={(e) => {
                          e.stopPropagation();
                          deleteApp(app.id);
                        }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Selected App Preview */}
      {selectedApp?.code && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated Code</CardTitle>
              <Button variant="outline" size="sm" onClick={() => downloadApp(selectedApp)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={Object.keys(selectedApp.code)[0]}>
              <TabsList className="w-full justify-start">
                {Object.keys(selectedApp.code).map((path) => (
                  <TabsTrigger key={path} value={path} className="text-xs">
                    {path}
                  </TabsTrigger>
                ))}
              </TabsList>
              {Object.entries(selectedApp.code).map(([path, code]) => (
                <TabsContent key={path} value={path}>
                  <pre className="bg-muted p-4 rounded-md overflow-x-auto text-sm">
                    <code>{code}</code>
                  </pre>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Settings View
function SettingsView() {
  const [settings, setSettings] = useState({
    defaultTemperature: 0.7,
    defaultMaxTokens: 4096,
    autoSave: true,
    streamResponses: true,
    darkMode: false,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure your Agentic AI System</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Settings</CardTitle>
            <CardDescription>Default AI behavior settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Default Temperature: {settings.defaultTemperature}</Label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={settings.defaultTemperature}
                onChange={(e) => setSettings({ ...settings, defaultTemperature: parseFloat(e.target.value) })}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Label>Default Max Tokens: {settings.defaultMaxTokens}</Label>
              <input
                type="range"
                min="256"
                max="8192"
                step="256"
                value={settings.defaultMaxTokens}
                onChange={(e) => setSettings({ ...settings, defaultMaxTokens: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Stream Responses</Label>
              <Switch
                checked={settings.streamResponses}
                onCheckedChange={(checked) => setSettings({ ...settings, streamResponses: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Editor Settings</CardTitle>
            <CardDescription>File editor preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Auto Save</Label>
              <Switch
                checked={settings.autoSave}
                onCheckedChange={(checked) => setSettings({ ...settings, autoSave: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Framework</span>
                <span>Next.js 16</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Database</span>
                <span>SQLite (Prisma)</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Missing component
function Save({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
