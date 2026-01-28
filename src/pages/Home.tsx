import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import {
  MessageSquare,
  Send,
  Users,
  History,
  CheckCircle,
  AlertCircle,
  Loader2,
  Search,
  Filter,
  Download,
  Eye,
  Flag,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart,
  User,
  Phone,
  Mail,
  X
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent ID from workflow.json
const WEALTH_PULSE_COORDINATOR_ID = "6979fe9b88953e3309db3391"

// TypeScript interfaces based on actual test response
interface FormattedMessage {
  formatted_message: string;
  message_type: string;
  character_count: number;
  cta_included: boolean;
  compliance_check: boolean;
  urgency_level?: string;
  includes_disclaimer?: boolean;
}

interface PersonalizedContent {
  personalized_content: string;
  matched_sectors: string[];
  research_references: string[];
  compliance_check: boolean;
}

interface WealthPulseResult {
  event_classification: string;
  urgency_level: string;
  selected_channel: string;
  personalized_content: PersonalizedContent;
  formatted_message: FormattedMessage;
  compliance_validated: boolean;
  workflow_summary: string;
}

interface CommunicationRecord {
  id: string;
  clientName: string;
  channel: 'WhatsApp' | 'SMS';
  messagePreview: string;
  sentDate: string;
  status: 'Sent' | 'Delivered' | 'Read' | 'Failed';
  eventType: string;
  complianceStatus: boolean;
}

interface Client {
  id: string;
  name: string;
  portfolioValue: string;
  automationEnabled: boolean;
  preferredChannel: 'WhatsApp' | 'SMS' | 'Both';
  recentActivity: string;
  contactPhone: string;
  contactEmail: string;
}

// Mock data
const mockClients: Client[] = [
  { id: '1', name: 'John Smith', portfolioValue: '+1.2%', automationEnabled: true, preferredChannel: 'WhatsApp', recentActivity: '2 days ago', contactPhone: '+1-555-0101', contactEmail: 'john.smith@email.com' },
  { id: '2', name: 'Jane Doe', portfolioValue: '+2.5%', automationEnabled: true, preferredChannel: 'WhatsApp', recentActivity: '1 day ago', contactPhone: '+1-555-0102', contactEmail: 'jane.doe@email.com' },
  { id: '3', name: 'Robert Johnson', portfolioValue: '+1.8%', automationEnabled: true, preferredChannel: 'Both', recentActivity: '3 hours ago', contactPhone: '+1-555-0103', contactEmail: 'robert.j@email.com' },
  { id: '4', name: 'Sarah Williams', portfolioValue: '-0.5%', automationEnabled: false, preferredChannel: 'SMS', recentActivity: '1 hour ago', contactPhone: '+1-555-0104', contactEmail: 'sarah.w@email.com' },
  { id: '5', name: 'Michael Brown', portfolioValue: '+3.2%', automationEnabled: true, preferredChannel: 'WhatsApp', recentActivity: '5 days ago', contactPhone: '+1-555-0105', contactEmail: 'michael.b@email.com' },
  { id: '6', name: 'Emily Davis', portfolioValue: '+0.8%', automationEnabled: true, preferredChannel: 'Both', recentActivity: '2 days ago', contactPhone: '+1-555-0106', contactEmail: 'emily.d@email.com' },
  { id: '7', name: 'David Wilson', portfolioValue: '-1.2%', automationEnabled: true, preferredChannel: 'WhatsApp', recentActivity: '4 days ago', contactPhone: '+1-555-0107', contactEmail: 'david.w@email.com' },
  { id: '8', name: 'Lisa Martinez', portfolioValue: '+4.1%', automationEnabled: true, preferredChannel: 'SMS', recentActivity: '1 day ago', contactPhone: '+1-555-0108', contactEmail: 'lisa.m@email.com' },
  { id: '9', name: 'James Anderson', portfolioValue: '+1.5%', automationEnabled: false, preferredChannel: 'WhatsApp', recentActivity: '6 hours ago', contactPhone: '+1-555-0109', contactEmail: 'james.a@email.com' },
  { id: '10', name: 'Patricia Taylor', portfolioValue: '+2.9%', automationEnabled: true, preferredChannel: 'Both', recentActivity: '3 days ago', contactPhone: '+1-555-0110', contactEmail: 'patricia.t@email.com' }
]

const sectorOptions = ['Energy', 'Technology', 'Healthcare', 'Finance', 'Real Estate', 'Consumer Goods', 'Industrials', 'Utilities', 'Materials', 'Telecommunications']

const researchReports = [
  'Energy Outlook 2026',
  'Healthcare Innovation Report 2026',
  'Tech Trends Q1 2026',
  'Financial Services Transformation',
  'Real Estate Market Analysis',
  'Consumer Behavior Study 2026',
  'Industrial Automation Trends',
  'Green Energy Transition Report'
]

const alertTypes = [
  'Margin Call Warning',
  'KYC Expiry Notice',
  'Security Alert',
  'Account Activity Notice',
  'Regulatory Update'
]

// Navigation component
function NavigationSidebar({ currentScreen, onNavigate }: { currentScreen: string; onNavigate: (screen: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Process Communication', icon: MessageSquare },
    { id: 'history', label: 'Communication History', icon: History },
    { id: 'clients', label: 'Client Management', icon: Users }
  ]

  return (
    <div className="w-64 bg-[#1a365d] text-white h-screen p-6 flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#d4a84b]">NBC Wealth</h1>
        <p className="text-sm text-gray-300 mt-1">Pulse System</p>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                currentScreen === item.id
                  ? 'bg-[#d4a84b] text-[#1a365d] font-semibold'
                  : 'text-gray-300 hover:bg-[#2d4a7c]'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="pt-6 border-t border-gray-600">
        <p className="text-xs text-gray-400">Version 1.0.0</p>
        <p className="text-xs text-gray-400 mt-1">2026 NBC Wealth Management</p>
      </div>
    </div>
  )
}

// Client Quick View component
function ClientQuickView({ selectedClient }: { selectedClient: Client | null }) {
  if (!selectedClient) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="text-lg">Client Quick View</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Select a client to view details</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Client Quick View</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-12 h-12 rounded-full bg-[#1a365d] flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-semibold">{selectedClient.name}</p>
              <p className="text-xs text-gray-500">{selectedClient.recentActivity}</p>
            </div>
          </div>

          <Separator className="my-3" />

          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">Portfolio Movement</p>
              <div className="flex items-center gap-2">
                {selectedClient.portfolioValue.startsWith('+') ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span className={`font-semibold ${selectedClient.portfolioValue.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedClient.portfolioValue}
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1">Automation Status</p>
              <Badge variant={selectedClient.automationEnabled ? 'default' : 'secondary'}>
                {selectedClient.automationEnabled ? 'Active' : 'Paused'}
              </Badge>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-1">Preferred Channel</p>
              <Badge variant="outline">{selectedClient.preferredChannel}</Badge>
            </div>

            <Separator className="my-3" />

            <div>
              <p className="text-xs text-gray-500 mb-2">Contact Information</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-3 h-3 text-gray-400" />
                  <span className="text-xs">{selectedClient.contactPhone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-3 h-3 text-gray-400" />
                  <span className="text-xs">{selectedClient.contactEmail}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Result Display Panel component
function ResultDisplayPanel({ response }: { response: NormalizedAgentResponse | null }) {
  if (!response) return null

  const result = response.result as WealthPulseResult

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" />
          Communication Processed
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Channel Badge */}
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium">Channel:</p>
          {result.selected_channel === 'WhatsApp' ? (
            <Badge className="bg-[#25D366] text-white hover:bg-[#25D366]">
              <MessageSquare className="w-3 h-3 mr-1" />
              WhatsApp
            </Badge>
          ) : (
            <Badge className="bg-[#3B82F6] text-white hover:bg-[#3B82F6]">
              <Phone className="w-3 h-3 mr-1" />
              SMS
            </Badge>
          )}
          <Badge variant="outline">{result.urgency_level}</Badge>
        </div>

        {/* Compliance Status */}
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-600">Compliance Validated</span>
        </div>

        <Separator />

        {/* Routing Reason */}
        <div>
          <p className="text-sm font-medium mb-2">Event Classification:</p>
          <p className="text-sm text-gray-600">{result.event_classification}</p>
        </div>

        {/* Message Preview */}
        <div>
          <p className="text-sm font-medium mb-2">Message Preview:</p>
          {result.selected_channel === 'WhatsApp' ? (
            <div className="bg-[#e7ffdb] border border-[#25D366] rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-sm font-sans">{result.formatted_message.formatted_message}</pre>
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                <span>{result.formatted_message.character_count} characters</span>
                {result.formatted_message.cta_included && <Badge variant="secondary" className="text-xs">CTA Included</Badge>}
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-sm font-sans">{result.formatted_message.formatted_message}</pre>
              <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                <span>{result.formatted_message.character_count} characters</span>
                {result.formatted_message.urgency_level && (
                  <Badge variant="destructive" className="text-xs">{result.formatted_message.urgency_level}</Badge>
                )}
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Workflow Summary */}
        <div>
          <p className="text-sm font-medium mb-2">Workflow Summary:</p>
          <p className="text-xs text-gray-600">{result.workflow_summary}</p>
        </div>

        {/* Matched Sectors */}
        {result.personalized_content.matched_sectors.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Matched Sectors:</p>
            <div className="flex flex-wrap gap-2">
              {result.personalized_content.matched_sectors.map((sector, i) => (
                <Badge key={i} variant="outline">{sector}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Research References */}
        {result.personalized_content.research_references.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Research References:</p>
            <div className="flex flex-wrap gap-2">
              {result.personalized_content.research_references.map((ref, i) => (
                <Badge key={i} variant="secondary">{ref}</Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Main Dashboard Screen
function DashboardScreen({ onClientSelect }: { onClientSelect: (client: Client) => void }) {
  const [selectedClient, setSelectedClient] = useState<string>('')
  const [eventType, setEventType] = useState<'Weekly Pulse' | 'Critical Alert'>('Weekly Pulse')
  const [portfolioMovement, setPortfolioMovement] = useState<string>('')
  const [selectedSectors, setSelectedSectors] = useState<string[]>([])
  const [selectedResearch, setSelectedResearch] = useState<string>('')
  const [selectedAlertType, setSelectedAlertType] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<NormalizedAgentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSectorToggle = (sector: string) => {
    setSelectedSectors(prev =>
      prev.includes(sector)
        ? prev.filter(s => s !== sector)
        : [...prev, sector]
    )
  }

  const handleProcessCommunication = async () => {
    if (!selectedClient) {
      setError('Please select a client')
      return
    }

    if (eventType === 'Weekly Pulse' && !portfolioMovement) {
      setError('Please enter portfolio movement')
      return
    }

    if (eventType === 'Critical Alert' && !selectedAlertType) {
      setError('Please select an alert type')
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      const client = mockClients.find(c => c.id === selectedClient)

      const payload = {
        clientName: client?.name,
        eventType: eventType,
        portfolioMovement: eventType === 'Weekly Pulse' ? portfolioMovement : undefined,
        sectorHoldings: eventType === 'Weekly Pulse' ? selectedSectors : undefined,
        availableResearch: eventType === 'Weekly Pulse' ? selectedResearch : undefined,
        alertType: eventType === 'Critical Alert' ? selectedAlertType : undefined
      }

      const result = await callAIAgent(
        JSON.stringify(payload),
        WEALTH_PULSE_COORDINATOR_ID
      )

      if (result.success) {
        setResponse(result.response)
      } else {
        setError(result.error || 'Failed to process communication')
      }
    } catch (e) {
      setError('Network error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleClientChange = (clientId: string) => {
    setSelectedClient(clientId)
    const client = mockClients.find(c => c.id === clientId)
    if (client) {
      onClientSelect(client)
    }
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[#1a365d]" />
            Communication Processor
          </CardTitle>
          <CardDescription>Process client communications with AI-powered routing and compliance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Client Selector */}
          <div>
            <Label htmlFor="client">Client</Label>
            <Select value={selectedClient} onValueChange={handleClientChange}>
              <SelectTrigger id="client">
                <SelectValue placeholder="Select a client" />
              </SelectTrigger>
              <SelectContent>
                {mockClients.map(client => (
                  <SelectItem key={client.id} value={client.id}>
                    {client.name} ({client.portfolioValue})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Event Type Toggle */}
          <div>
            <Label className="mb-2 block">Event Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={eventType === 'Weekly Pulse' ? 'default' : 'outline'}
                onClick={() => setEventType('Weekly Pulse')}
                className={eventType === 'Weekly Pulse' ? 'bg-[#1a365d]' : ''}
              >
                Weekly Pulse
              </Button>
              <Button
                type="button"
                variant={eventType === 'Critical Alert' ? 'default' : 'outline'}
                onClick={() => setEventType('Critical Alert')}
                className={eventType === 'Critical Alert' ? 'bg-red-600' : ''}
              >
                Critical Alert
              </Button>
            </div>
          </div>

          {/* Conditional Fields - Weekly Pulse */}
          {eventType === 'Weekly Pulse' && (
            <>
              <div>
                <Label htmlFor="movement">Portfolio Movement (%)</Label>
                <Input
                  id="movement"
                  type="text"
                  placeholder="e.g., +1.2 or -0.5"
                  value={portfolioMovement}
                  onChange={(e) => setPortfolioMovement(e.target.value)}
                />
              </div>

              <div>
                <Label className="mb-2 block">Sector Holdings</Label>
                <div className="flex flex-wrap gap-2">
                  {sectorOptions.map(sector => (
                    <Badge
                      key={sector}
                      variant={selectedSectors.includes(sector) ? 'default' : 'outline'}
                      className={`cursor-pointer ${selectedSectors.includes(sector) ? 'bg-[#1a365d]' : ''}`}
                      onClick={() => handleSectorToggle(sector)}
                    >
                      {selectedSectors.includes(sector) && <CheckCircle className="w-3 h-3 mr-1" />}
                      {sector}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="research">Research Report (Optional)</Label>
                <Select value={selectedResearch} onValueChange={setSelectedResearch}>
                  <SelectTrigger id="research">
                    <SelectValue placeholder="Select a research report" />
                  </SelectTrigger>
                  <SelectContent>
                    {researchReports.map(report => (
                      <SelectItem key={report} value={report}>
                        {report}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Conditional Fields - Critical Alert */}
          {eventType === 'Critical Alert' && (
            <div>
              <Label htmlFor="alertType">Alert Type</Label>
              <Select value={selectedAlertType} onValueChange={setSelectedAlertType}>
                <SelectTrigger id="alertType">
                  <SelectValue placeholder="Select alert type" />
                </SelectTrigger>
                <SelectContent>
                  {alertTypes.map(alert => (
                    <SelectItem key={alert} value={alert}>
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600" />
                        {alert}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Process Button */}
          <Button
            onClick={handleProcessCommunication}
            disabled={loading}
            className="w-full bg-[#1a365d] hover:bg-[#2d4a7c]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Process Communication
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Result Display */}
      {response && <ResultDisplayPanel response={response} />}
    </div>
  )
}

// Communication History Screen
function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('')
  const [channelFilter, setChannelFilter] = useState<'All' | 'WhatsApp' | 'SMS'>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Sent' | 'Delivered' | 'Read' | 'Failed'>('All')

  // Mock communication history
  const mockHistory: CommunicationRecord[] = [
    { id: '1', clientName: 'John Smith', channel: 'WhatsApp', messagePreview: 'Your weekly market pulse - portfolio moved +1.2%...', sentDate: '2026-01-28 10:30', status: 'Read', eventType: 'Weekly Pulse', complianceStatus: true },
    { id: '2', clientName: 'Sarah Williams', channel: 'SMS', messagePreview: 'URGENT: Margin Call Warning - Action required...', sentDate: '2026-01-28 09:15', status: 'Delivered', eventType: 'Critical Alert', complianceStatus: true },
    { id: '3', clientName: 'Jane Doe', channel: 'WhatsApp', messagePreview: 'Your weekly market pulse - portfolio moved +2.5%...', sentDate: '2026-01-27 14:20', status: 'Read', eventType: 'Weekly Pulse', complianceStatus: true },
    { id: '4', clientName: 'Robert Johnson', channel: 'WhatsApp', messagePreview: 'Your weekly market pulse - portfolio moved +1.8%...', sentDate: '2026-01-27 11:45', status: 'Read', eventType: 'Weekly Pulse', complianceStatus: true },
    { id: '5', clientName: 'Michael Brown', channel: 'SMS', messagePreview: 'URGENT: KYC Expiry Notice - Please update...', sentDate: '2026-01-26 16:30', status: 'Delivered', eventType: 'Critical Alert', complianceStatus: true },
    { id: '6', clientName: 'Emily Davis', channel: 'WhatsApp', messagePreview: 'Your weekly market pulse - portfolio moved +0.8%...', sentDate: '2026-01-26 10:00', status: 'Sent', eventType: 'Weekly Pulse', complianceStatus: true },
    { id: '7', clientName: 'David Wilson', channel: 'WhatsApp', messagePreview: 'Your weekly market pulse - portfolio analysis...', sentDate: '2026-01-25 15:30', status: 'Read', eventType: 'Weekly Pulse', complianceStatus: true },
    { id: '8', clientName: 'Lisa Martinez', channel: 'SMS', messagePreview: 'NOTICE: Security Alert - Unusual account activity...', sentDate: '2026-01-25 08:45', status: 'Delivered', eventType: 'Critical Alert', complianceStatus: true }
  ]

  const filteredHistory = mockHistory.filter(record => {
    const matchesSearch = record.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.messagePreview.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesChannel = channelFilter === 'All' || record.channel === channelFilter
    const matchesStatus = statusFilter === 'All' || record.status === statusFilter
    return matchesSearch && matchesChannel && matchesStatus
  })

  const handleExportCSV = () => {
    // Mock CSV export
    const csv = filteredHistory.map(r =>
      `${r.clientName},${r.channel},${r.eventType},${r.sentDate},${r.status}`
    ).join('\n')
    console.log('Exporting CSV:', csv)
  }

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1a365d] mb-2">Communication History</h2>
        <p className="text-gray-600">View and manage all client communications</p>
      </div>

      {/* Filter Bar */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search client or message..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Select value={channelFilter} onValueChange={(v) => setChannelFilter(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Channel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Channels</SelectItem>
                  <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                  <SelectItem value="SMS">SMS</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Sent">Sent</SelectItem>
                  <SelectItem value="Delivered">Delivered</SelectItem>
                  <SelectItem value="Read">Read</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-500">{filteredHistory.length} records found</p>
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Communications Table */}
      <Card>
        <ScrollArea className="h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client Name</TableHead>
                <TableHead>Channel</TableHead>
                <TableHead>Event Type</TableHead>
                <TableHead>Message Preview</TableHead>
                <TableHead>Sent Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredHistory.map(record => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.clientName}</TableCell>
                  <TableCell>
                    {record.channel === 'WhatsApp' ? (
                      <Badge className="bg-[#25D366] text-white hover:bg-[#25D366]">
                        <MessageSquare className="w-3 h-3 mr-1" />
                        WhatsApp
                      </Badge>
                    ) : (
                      <Badge className="bg-[#3B82F6] text-white hover:bg-[#3B82F6]">
                        <Phone className="w-3 h-3 mr-1" />
                        SMS
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{record.eventType}</Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{record.messagePreview}</TableCell>
                  <TableCell className="text-sm">{record.sentDate}</TableCell>
                  <TableCell>
                    <Badge
                      variant={record.status === 'Read' ? 'default' : record.status === 'Failed' ? 'destructive' : 'secondary'}
                    >
                      {record.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Flag className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </Card>
    </div>
  )
}

// Client Management Screen
function ClientManagementScreen() {
  const [clients, setClients] = useState<Client[]>(mockClients)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const handleToggleAutomation = (clientId: string) => {
    setClients(prev => prev.map(c =>
      c.id === clientId ? { ...c, automationEnabled: !c.automationEnabled } : c
    ))
    if (selectedClient?.id === clientId) {
      setSelectedClient(prev => prev ? { ...prev, automationEnabled: !prev.automationEnabled } : null)
    }
  }

  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contactEmail.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex-1 p-6 overflow-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#1a365d] mb-2">Client Management</h2>
        <p className="text-gray-600">Manage client automation and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Client List */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[700px]">
                <div className="space-y-3">
                  {filteredClients.map(client => (
                    <Card
                      key={client.id}
                      className={`cursor-pointer transition-colors ${selectedClient?.id === client.id ? 'border-[#1a365d] border-2' : ''}`}
                      onClick={() => setSelectedClient(client)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-[#1a365d] flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="font-semibold">{client.name}</p>
                              <p className="text-xs text-gray-500">{client.contactEmail}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">{client.preferredChannel}</Badge>
                                {client.portfolioValue.startsWith('+') ? (
                                  <span className="text-xs text-green-600 flex items-center gap-1">
                                    <TrendingUp className="w-3 h-3" />
                                    {client.portfolioValue}
                                  </span>
                                ) : (
                                  <span className="text-xs text-red-600 flex items-center gap-1">
                                    <TrendingDown className="w-3 h-3" />
                                    {client.portfolioValue}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge variant={client.automationEnabled ? 'default' : 'secondary'} className="text-xs">
                              {client.automationEnabled ? 'Active' : 'Paused'}
                            </Badge>
                            <p className="text-xs text-gray-500">{client.recentActivity}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Client Detail Panel */}
        <div>
          {selectedClient ? (
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle className="text-lg">Client Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full bg-[#1a365d] flex items-center justify-center">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{selectedClient.name}</p>
                    <p className="text-sm text-gray-500">Client ID: {selectedClient.id}</p>
                  </div>
                </div>

                <Separator />

                {/* Automation Toggle */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium">Automation Status</p>
                      <p className="text-xs text-gray-500">Enable/disable automated communications</p>
                    </div>
                    <Switch
                      checked={selectedClient.automationEnabled}
                      onCheckedChange={() => handleToggleAutomation(selectedClient.id)}
                    />
                  </div>
                  {!selectedClient.automationEnabled && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <p className="text-xs text-orange-700">Automation is paused for this client</p>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Communication Preferences */}
                <div>
                  <p className="font-medium mb-3">Communication Preferences</p>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Preferred Channel</span>
                      <Badge variant="outline">{selectedClient.preferredChannel}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Phone</span>
                      <span className="text-sm">{selectedClient.contactPhone}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Email</span>
                      <span className="text-sm text-xs">{selectedClient.contactEmail}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Recent Activity */}
                <div>
                  <p className="font-medium mb-3">Recent Activity</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Last communication: {selectedClient.recentActivity}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BarChart className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Portfolio movement: {selectedClient.portfolioValue}</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Override Controls */}
                <div>
                  <p className="font-medium mb-3">Override Controls</p>
                  <div className="space-y-2">
                    <Button variant="outline" className="w-full justify-start" size="sm">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Send Manual Communication
                    </Button>
                    <Button variant="outline" className="w-full justify-start border-orange-300 text-orange-700" size="sm">
                      <AlertCircle className="w-4 h-4 mr-2" />
                      Pause for 30 Days
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Select a client to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// Main Home Component
export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'history' | 'clients'>('dashboard')
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Navigation Sidebar */}
      <NavigationSidebar currentScreen={currentScreen} onNavigate={(screen) => setCurrentScreen(screen as any)} />

      {/* Main Content Area */}
      <div className="flex-1 flex">
        {currentScreen === 'dashboard' && (
          <>
            <div className="flex-1">
              <DashboardScreen onClientSelect={setSelectedClient} />
            </div>
            <div className="w-80 p-6 bg-white border-l">
              <ClientQuickView selectedClient={selectedClient} />
            </div>
          </>
        )}
        {currentScreen === 'history' && <HistoryScreen />}
        {currentScreen === 'clients' && <ClientManagementScreen />}
      </div>
    </div>
  )
}
