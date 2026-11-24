import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { format } from 'date-fns'
import {
  Plus,
  Pencil,
  Send,
  History,
  Loader2,
  X,
  Eye,
  FileText,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { emailsApi, EmailTemplate, CreateEmailTemplateInput } from '@/services/emails'

const TEMPLATE_TYPES = [
  'APPLICATION_RECEIVED',
  'INTERVIEW_INVITATION',
  'INTERVIEW_RESCHEDULED',
  'INTERVIEW_CANCELLED',
  'INTERVIEW_REMINDER',
  'APPLICATION_ON_HOLD',
  'APPLICATION_REJECTED',
  'SELECTION_CONFIRMATION',
]

const PLACEHOLDERS = [
  '{{candidateName}}',
  '{{jobTitle}}',
  '{{companyName}}',
  '{{referenceNumber}}',
  '{{interviewRound}}',
  '{{interviewDate}}',
  '{{interviewTime}}',
  '{{interviewMode}}',
  '{{meetingLink}}',
  '{{interviewLocation}}',
  '{{cancellationReason}}',
]

const defaultForm: CreateEmailTemplateInput = {
  name: '',
  type: 'APPLICATION_RECEIVED',
  subject: '',
  body: '',
  isActive: true,
}

export function EmailTemplatesPage() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'templates' | 'history'>('templates')
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null)
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplate | null>(null)
  const [testTemplate, setTestTemplate] = useState<EmailTemplate | null>(null)
  const [testEmail, setTestEmail] = useState('')
  const [form, setForm] = useState<CreateEmailTemplateInput>(defaultForm)

  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['email-templates'],
    queryFn: emailsApi.getTemplates,
  })

  const { data: logsData, isLoading: logsLoading } = useQuery({
    queryKey: ['email-logs'],
    queryFn: () => emailsApi.getLogs({ limit: 50 }),
    enabled: activeTab === 'history',
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateEmailTemplateInput) => emailsApi.createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] })
      toast.success('Email template created')
      closeEditor()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create template'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateEmailTemplateInput> }) =>
      emailsApi.updateTemplate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-templates'] })
      toast.success('Email template updated')
      closeEditor()
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update template'),
  })

  const testMutation = useMutation({
    mutationFn: ({ email, type }: { email: string; type: string }) =>
      emailsApi.sendTestEmail(email, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-logs'] })
      toast.success('Test email recorded and sent (or simulated) successfully')
      setTestTemplate(null)
      setTestEmail('')
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Test email failed'),
  })

  const openCreate = () => {
    setEditingTemplate(null)
    setForm(defaultForm)
    setIsEditorOpen(true)
  }

  const openEdit = (template: EmailTemplate) => {
    setEditingTemplate(template)
    setForm({
      name: template.name,
      type: template.type,
      subject: template.subject,
      body: template.body,
      isActive: template.isActive,
    })
    setIsEditorOpen(true)
  }

  const closeEditor = () => {
    setIsEditorOpen(false)
    setEditingTemplate(null)
    setForm(defaultForm)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.subject.trim() || !form.body.trim()) {
      toast.error('Name, subject, and body are required')
      return
    }

    if (editingTemplate) {
      updateMutation.mutate({ id: editingTemplate.id, data: form })
    } else {
      createMutation.mutate(form)
    }
  }

  const insertPlaceholder = (placeholder: string) => {
    setForm((prev) => ({
      ...prev,
      body: `${prev.body}${prev.body ? '\n' : ''}${placeholder}`,
    }))
    toast.success(`${placeholder} added to template body`)
  }

  const renderPreview = (text: string) => {
    const vars: Record<string, string> = {
      candidateName: 'Jane Doe',
      jobTitle: 'Senior Software Engineer',
      companyName: 'Acme Corp',
      referenceNumber: 'APP-TEST-1234',
      interviewRound: 'Technical Round 1',
      interviewDate: 'November 28, 2026',
      interviewTime: '10:00 AM',
      interviewMode: 'Online',
      meetingLink: 'https://meet.google.com/test-room',
      interviewLocation: 'Conference Room 3B',
      cancellationReason: 'Scheduling conflict',
    }
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => vars[key] || `{{${key}}}`)
  }

  const typeLabel = (type: string) => type.split('_').map((item) => item[0] + item.slice(1).toLowerCase()).join(' ')

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Email Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Manage notification templates and review email delivery logs
          </p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Template
        </Button>
      </div>

      <div className="flex gap-2 border-b pb-2">
        <Button
          size="sm"
          variant={activeTab === 'templates' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('templates')}
          className="gap-1.5"
        >
          <FileText className="h-4 w-4" />
          Templates
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'history' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('history')}
          className="gap-1.5"
        >
          <History className="h-4 w-4" />
          Email History
        </Button>
      </div>

      {activeTab === 'templates' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Notification Templates</CardTitle>
            <CardDescription>
              Changes apply to future automated notifications. Dynamic placeholders are rendered at send time.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {templatesLoading ? (
              <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : !templates || templates.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">No email templates configured.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Template</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {templates.map((template) => (
                      <tr key={template.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-semibold">{template.name}</div>
                          {template.isDefault && <span className="text-[11px] text-muted-foreground">System default</span>}
                        </td>
                        <td className="px-4 py-3"><Badge variant="outline">{typeLabel(template.type)}</Badge></td>
                        <td className="px-4 py-3 max-w-xs truncate text-xs text-muted-foreground">{template.subject}</td>
                        <td className="px-4 py-3">
                          <Badge variant={template.isActive ? 'success' : 'secondary'}>{template.isActive ? 'Active' : 'Inactive'}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => setPreviewTemplate(template)} title="Preview template"><Eye className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => openEdit(template)} title="Edit template"><Pencil className="h-3.5 w-3.5" /></Button>
                            <Button variant="outline" size="sm" className="h-8 px-2 text-xs gap-1" onClick={() => setTestTemplate(template)} title="Send test email"><Send className="h-3.5 w-3.5" /> Test</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'history' && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Email Delivery History</CardTitle></CardHeader>
          <CardContent className="p-0">
            {logsLoading ? (
              <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
            ) : !logsData?.data.length ? (
              <div className="py-12 text-center text-sm text-muted-foreground">No email activity has been recorded yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground"><tr><th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Template</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Sent</th></tr></thead>
                  <tbody className="divide-y">
                    {logsData.data.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3 text-xs">{log.toEmails.join(', ')}</td>
                        <td className="px-4 py-3 max-w-sm truncate text-xs">{log.subject}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{log.template?.name || 'Manual/test'}</td>
                        <td className="px-4 py-3"><Badge variant={log.status === 'SENT' ? 'success' : log.status === 'FAILED' ? 'destructive' : 'secondary'}>{log.status}</Badge></td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{format(new Date(log.createdAt), 'MMM d, yyyy h:mm a')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Template Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button onClick={closeEditor} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
            <h2 className="text-xl font-bold">{editingTemplate ? 'Edit Email Template' : 'Create Email Template'}</h2>
            <form onSubmit={handleSave} className="mt-5 grid gap-5 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <div><Label>Template Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Candidate Selection Confirmation" required /></div>
                <div><Label>Notification Type *</Label><select className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} disabled={!!editingTemplate && editingTemplate.isDefault}>{TEMPLATE_TYPES.map((type) => <option key={type} value={type}>{typeLabel(type)}</option>)}</select></div>
                <div><Label>Subject *</Label><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Update for {{candidateName}}" required /></div>
                <div><Label>Body *</Label><textarea rows={13} className="mt-1 w-full rounded-md border border-input bg-background p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Dear {{candidateName}}, ..." required /></div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (send this notification automatically)</label>
                <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={closeEditor}>Cancel</Button><Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>{(createMutation.isPending || updateMutation.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editingTemplate ? 'Save Changes' : 'Create Template'}</Button></div>
              </div>
              <aside className="rounded-lg border bg-muted/20 p-3 h-fit">
                <h3 className="text-sm font-semibold">Available Placeholders</h3>
                <p className="mt-1 text-xs text-muted-foreground">Click to append a tag to the email body.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{PLACEHOLDERS.map((placeholder) => <button type="button" key={placeholder} onClick={() => insertPlaceholder(placeholder)} className="rounded bg-background border px-1.5 py-1 font-mono text-[10px] hover:border-primary hover:text-primary">{placeholder}</button>)}</div>
              </aside>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border bg-background p-6 shadow-xl">
            <button onClick={() => setPreviewTemplate(null)} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
            <h2 className="text-lg font-bold">Email Preview</h2>
            <p className="text-xs text-muted-foreground mb-4">Sample values replace dynamic placeholders in this preview.</p>
            <div className="rounded-lg border bg-muted/10 p-5"><div className="text-xs text-muted-foreground">Subject</div><div className="mb-4 font-semibold">{renderPreview(previewTemplate.subject)}</div><div className="border-t pt-4 whitespace-pre-wrap text-sm leading-6">{renderPreview(previewTemplate.body)}</div></div>
            <div className="mt-4 flex justify-end"><Button variant="outline" onClick={() => setPreviewTemplate(null)}>Close</Button></div>
          </div>
        </div>
      )}

      {/* Send Test Email Modal */}
      {testTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-md rounded-lg border bg-background p-6 shadow-xl">
            <button onClick={() => setTestTemplate(null)} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button>
            <h2 className="text-lg font-bold">Send Test Email</h2>
            <p className="mt-1 text-xs text-muted-foreground">Template: {testTemplate.name}</p>
            <div className="mt-4"><Label>Recipient Email *</Label><Input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="you@example.com" /></div>
            <p className="mt-3 text-xs text-muted-foreground">Without `RESEND_API_KEY`, this will be safely simulated and saved in Email History instead of delivered externally.</p>
            <div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={() => setTestTemplate(null)}>Cancel</Button><Button disabled={!testEmail || testMutation.isPending} onClick={() => testMutation.mutate({ email: testEmail, type: testTemplate.type })}>{testMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}<Send className="mr-1.5 h-4 w-4" />Send Test</Button></div>
          </div>
        </div>
      )}
    </div>
  )
}
