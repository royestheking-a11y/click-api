'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Api, ApiExecutionLog, ApiMetrics } from '@clickapi/types';
import { 
  Button, Card, CardContent, Badge, Tabs, TabPanel, LoadingState, Input, Modal, Select
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';

export default function ApiDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [api, setApi] = useState<Api | null>(null);
  const [logs, setLogs] = useState<ApiExecutionLog[]>([]);
  const [metrics, setMetrics] = useState<ApiMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  
  // States for interactive runner
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [running, setRunning] = useState(false);
  const [latestLog, setLatestLog] = useState<ApiExecutionLog | null>(null);
  
  // Security
  const [revealToken, setRevealToken] = useState(false);

  // Publish Modal State
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishCategory, setPublishCategory] = useState('productivity');
  const [publishPrice, setPublishPrice] = useState('0');
  const [publishing, setPublishing] = useState(false);

  // Tab State
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [apiRes, execRes] = await Promise.all([
          apiClient.get(`/apis/${params.id}`),
          apiClient.get(`/apis/${params.id}/executions`)
        ]);
        
        const apiData = apiRes.data.data.api;
        setApi(apiData);
        setLogs(execRes.data.data.logs);
        setMetrics(execRes.data.data.metrics);
        
        // Setup default inputs
        const defaultInputs: Record<string, any> = {};
        apiData.endpoints[0]?.parameters.forEach((p: any) => {
          defaultInputs[p.name] = p.defaultValue !== undefined ? p.defaultValue : '';
        });
        setInputs(defaultInputs);

      } catch (err: any) {
        if (err.response?.status === 403 || err.response?.status === 404) {
          router.push('/dashboard/apis');
          toast({ title: 'Access Denied', description: 'API not found or unauthorized', variant: 'danger' });
        } else {
          toast({ title: 'Error', description: 'Failed to load API details', variant: 'danger' });
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [params.id, router, toast]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied', description: `${label} copied to clipboard`, variant: 'info' });
  };

  const handleRunApi = async () => {
    if (!api) return;
    setRunning(true);
    setLatestLog(null);
    try {
      await apiClient.post(`/apis/${api.id}/execute`, inputs, {
        headers: { Authorization: `Bearer ${api.apiToken}` }
      });
      // Fetch latest execution log
      const res = await apiClient.get(`/apis/${api.id}/executions`);
      setLogs(res.data.data.logs);
      setMetrics(res.data.data.metrics);
      setLatestLog(res.data.data.logs[0]);
    } catch (err: any) {
      const res = await apiClient.get(`/apis/${api.id}/executions`);
      setLogs(res.data.data.logs);
      setMetrics(res.data.data.metrics);
      setLatestLog(res.data.data.logs[0] || null);
    } finally {
      setRunning(false);
    }
  };

  const handlePublish = async () => {
    if (!api) return;
    setPublishing(true);
    try {
      await apiClient.post('/marketplace/publish', {
        apiId: api.id,
        category: publishCategory,
        price: Math.floor(parseFloat(publishPrice) * 100), // convert dollars to cents
        currency: 'USD'
      });
      toast({ title: 'Published', description: 'API is now live on the marketplace!', variant: 'success' });
      setPublishModalOpen(false);
      setApi({...api, visibility: 'public'});
    } catch (err: any) {
      toast({ 
        title: 'Publish Failed', 
        description: err.response?.data?.error?.message || 'Could not publish API', 
        variant: 'danger' 
      });
    } finally {
      setPublishing(false);
    }
  };

  if (loading) return <LoadingState text="Loading API details..." className="min-h-[60vh]" />;
  if (!api) return null;

  const endpoint = api.endpoints[0];
  const fullUrl = `https://api.clickapi.app${endpoint?.path || '/v1/unknown'}`;

  // Generate Snippets
  const curlSnippet = `curl -X ${endpoint?.method || 'POST'} ${fullUrl} \\
  -H "Authorization: Bearer ${api.apiToken}" \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(inputs, null, 2)}'`;

  const jsSnippet = `fetch('${fullUrl}', {
  method: '${endpoint?.method || 'POST'}',
  headers: {
    'Authorization': 'Bearer ${api.apiToken}',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(${JSON.stringify(inputs, null, 2)})
})
.then(response => response.json())
.then(data => console.log(data));`;

  const pythonSnippet = `import requests

url = "${fullUrl}"
headers = {
    "Authorization": "Bearer ${api.apiToken}",
    "Content-Type": "application/json"
}
data = ${JSON.stringify(inputs, null, 4)}

response = requests.${endpoint?.method?.toLowerCase() || 'post'}(url, headers=headers, json=data)
print(response.json())`;

  const tabs = [
    { id: 'overview', label: 'Overview & Runner' },
    { id: 'docs', label: 'Interactive Docs' },
    { id: 'snippets', label: 'Code Snippets' },
    { id: 'activity', label: 'Activity Logs' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">{api.name}</h1>
            <Badge variant={api.status === 'active' ? 'success' : api.status === 'paused' ? 'warning' : 'default'}>
              {api.status}
            </Badge>
            <Badge variant="success">v{api.version}</Badge>
          </div>
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="font-mono font-medium text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded">{endpoint?.method}</span>
              <span className="font-mono">{fullUrl}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {api.visibility === 'private' ? (
             <Button variant="primary" onClick={() => setPublishModalOpen(true)}>Publish to Marketplace</Button>
          ) : (
             <Badge variant="brand">Published</Badge>
          )}
          <Button variant="outline" onClick={() => copyToClipboard(fullUrl, 'Endpoint URL')}>Copy Endpoint</Button>
          <Button variant="outline" onClick={() => router.push('/dashboard/apis')}>Back to APIs</Button>
        </div>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="mt-4" />

      {/* TAB 1: OVERVIEW & RUNNER */}
      <TabPanel tabId="overview" activeTab={activeTab}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          
          {/* Left: Token & Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-border bg-background-surface">
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Authentication</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-background-elevated rounded-lg border border-border">
                    <div>
                      <p className="text-xs text-text-secondary mb-1">API Token</p>
                      <p className="text-sm font-mono text-text-primary">
                        {revealToken ? api.apiToken : '••••••••••••••••••••••••••••••••'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setRevealToken(!revealToken)}>
                        {revealToken ? 'Hide' : 'Reveal'}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(api.apiToken, 'Token')}>
                        Copy
                      </Button>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">Rotate Token</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border bg-background-surface">
              <CardContent className="p-5">
                <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wider">Request Builder</h3>
                <div className="space-y-4">
                  {endpoint?.parameters.map((param) => (
                    <div key={param.name}>
                      <label className="block text-sm font-medium text-text-primary mb-1 flex justify-between">
                        <span>{param.name}</span>
                        {param.required && <span className="text-status-danger text-xs">*</span>}
                      </label>
                      <Input 
                        type={param.type === 'number' ? 'number' : 'text'}
                        placeholder={param.example ? String(param.example) : `Enter ${param.name}`}
                        value={inputs[param.name] || ''}
                        onChange={(e) => setInputs({...inputs, [param.name]: e.target.value})}
                      />
                    </div>
                  ))}
                  {endpoint?.parameters.length === 0 && (
                    <p className="text-sm text-text-secondary">No parameters required for this endpoint.</p>
                  )}
                  <Button variant="primary" className="w-full mt-4" onClick={handleRunApi} loading={running}>
                    Try API
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Response Viewer */}
          <div className="lg:col-span-7">
            <Card className="border-border bg-[#0D1117] h-full min-h-[500px] flex flex-col">
              <div className="px-4 py-3 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between">
                <span className="text-xs font-mono font-semibold uppercase text-[#8B949E] tracking-wider">Response JSON</span>
                {latestLog && (
                  <div className="flex items-center gap-4 text-xs font-mono font-bold">
                    <span className={latestLog.responseCode === 200 ? 'text-[#3FB950]' : 'text-[#F85149]'}>
                      HTTP {latestLog.responseCode}
                    </span>
                    <span className="text-[#8B949E]">{latestLog.durationMs}ms</span>
                  </div>
                )}
              </div>
              <div className="flex-1 p-4 overflow-auto">
                {latestLog ? (
                  <pre className="text-sm font-mono text-[#E6EDF3]">
                    {JSON.stringify(latestLog.responseBody, null, 2)}
                  </pre>
                ) : (
                  <div className="h-full flex items-center justify-center text-[#8B949E] text-sm">
                    Enter parameters and click "Try API" to see the response.
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </TabPanel>

      {/* TAB 2: DOCS */}
      <TabPanel tabId="docs" activeTab={activeTab}>
        <Card className="mt-6 bg-background-surface">
          <CardContent className="p-8 prose prose-invert max-w-none">
            <h2>{api.name} Documentation</h2>
            <p className="text-text-secondary">{api.description}</p>
            
            <hr className="border-border my-8" />
            
            <h3>Authentication</h3>
            <p>All requests must include the API Token in the Authorization header as a Bearer token.</p>
            <pre><code>Authorization: Bearer {'<YOUR_API_TOKEN>'}</code></pre>
            
            <h3>Endpoint</h3>
            <p><strong>{endpoint?.method}</strong> <code>{fullUrl}</code></p>
            
            <h3>Parameters</h3>
            {endpoint?.parameters.length ? (
              <table className="w-full text-left border-collapse mt-4">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2">Name</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {endpoint.parameters.map((p) => (
                    <tr key={p.name}>
                      <td className="py-2 font-mono text-brand-primary">{p.name}</td>
                      <td className="font-mono text-sm">{p.type}</td>
                      <td>{p.required ? <span className="text-status-danger font-bold">Yes</span> : 'No'}</td>
                      <td className="text-text-secondary">{p.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No parameters required.</p>
            )}

            <h3>Expected Response</h3>
            <pre><code>{`{
  "success": true,
  "data": {
    "result": "Workflow \\"${api.name}\\" executed successfully.",
    "extractedData": { ... }
  }
}`}</code></pre>
          </CardContent>
        </Card>
      </TabPanel>

      {/* TAB 3: SNIPPETS */}
      <TabPanel tabId="snippets" activeTab={activeTab}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <Card className="bg-[#0D1117] border-[#30363D]">
            <div className="px-4 py-2 border-b border-[#30363D] flex justify-between items-center bg-[#161B22]">
              <span className="text-xs font-mono text-[#8B949E] uppercase">cURL</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(curlSnippet, 'cURL snippet')}>Copy</Button>
            </div>
            <pre className="p-4 text-xs font-mono text-[#E6EDF3] overflow-auto">
              {curlSnippet}
            </pre>
          </Card>
          
          <Card className="bg-[#0D1117] border-[#30363D]">
            <div className="px-4 py-2 border-b border-[#30363D] flex justify-between items-center bg-[#161B22]">
              <span className="text-xs font-mono text-[#8B949E] uppercase">Node.js (Fetch)</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(jsSnippet, 'JS snippet')}>Copy</Button>
            </div>
            <pre className="p-4 text-xs font-mono text-[#E6EDF3] overflow-auto">
              {jsSnippet}
            </pre>
          </Card>

          <Card className="bg-[#0D1117] border-[#30363D]">
            <div className="px-4 py-2 border-b border-[#30363D] flex justify-between items-center bg-[#161B22]">
              <span className="text-xs font-mono text-[#8B949E] uppercase">Python (Requests)</span>
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(pythonSnippet, 'Python snippet')}>Copy</Button>
            </div>
            <pre className="p-4 text-xs font-mono text-[#E6EDF3] overflow-auto">
              {pythonSnippet}
            </pre>
          </Card>
        </div>
      </TabPanel>

      {/* TAB 4: ACTIVITY */}
      <TabPanel tabId="activity" activeTab={activeTab}>
        <div className="grid grid-cols-3 gap-6 mt-6 mb-8">
          <Card className="bg-background-surface"><CardContent className="p-5 text-center"><p className="text-xs text-text-secondary uppercase mb-1">Total Executions</p><p className="text-3xl font-bold">{metrics?.totalExecutions || 0}</p></CardContent></Card>
          <Card className="bg-background-surface"><CardContent className="p-5 text-center"><p className="text-xs text-text-secondary uppercase mb-1">Success Rate</p><p className="text-3xl font-bold text-status-success">{metrics?.totalExecutions ? Math.round(((metrics?.successfulRuns||0)/(metrics?.totalExecutions||1))*100) : 0}%</p></CardContent></Card>
          <Card className="bg-background-surface"><CardContent className="p-5 text-center"><p className="text-xs text-text-secondary uppercase mb-1">Avg Response Time</p><p className="text-3xl font-bold">{metrics?.averageExecutionTimeMs || 0}ms</p></CardContent></Card>
        </div>

        <Card className="bg-background-surface">
          <div className="p-5 border-b border-border font-semibold">Recent Execution Logs</div>
          <div className="divide-y divide-border">
            {logs.slice(0, 10).map(log => (
              <div key={log.id} className="p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Badge variant={log.status === 'success' ? 'success' : 'danger'}>{log.status}</Badge>
                  <span className="text-sm font-mono text-text-secondary">{new Date(log.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-sm font-mono">
                  {log.durationMs}ms
                </div>
              </div>
            ))}
            {logs.length === 0 && <div className="p-8 text-center text-text-secondary">No executions recorded yet.</div>}
          </div>
        </Card>
      </TabPanel>

      {/* Publish Modal */}
      <Modal isOpen={publishModalOpen} onClose={() => !publishing && setPublishModalOpen(false)} title="Publish to Marketplace">
        <div className="space-y-4 py-4">
          <p className="text-sm text-text-secondary">Monetize your workflow by publishing it to the ClickAPI Marketplace. Your private endpoints and secret tokens will remain securely hidden.</p>
          
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Category</label>
            <Select 
              options={[
                { value: 'productivity', label: 'Productivity' },
                { value: 'data-extraction', label: 'Data Extraction' },
                { value: 'automation', label: 'Automation' },
                { value: 'developer-tools', label: 'Developer Tools' },
                { value: 'e-commerce', label: 'E-Commerce' },
                { value: 'social-media', label: 'Social Media' },
              ]}
              value={publishCategory}
              onChange={(e) => setPublishCategory(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Price (USD)</label>
            <div className="flex items-center gap-2">
              <span className="text-text-secondary">$</span>
              <Input 
                type="number" 
                min="0"
                step="0.01"
                placeholder="0.00" 
                value={publishPrice}
                onChange={(e) => setPublishPrice(e.target.value)}
              />
            </div>
            <p className="text-xs text-text-tertiary mt-1">Set to 0 for a free API. ClickAPI takes a 10% fee on paid APIs.</p>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => setPublishModalOpen(false)} disabled={publishing}>Cancel</Button>
            <Button variant="primary" onClick={handlePublish} loading={publishing}>Publish API</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
