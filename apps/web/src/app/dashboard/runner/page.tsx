'use client';

import React, { useEffect, useState } from 'react';
import { apiClient } from '@/services/api';
import { Api, ApiExecutionLog, ApiMetrics, ApiParameter } from '@clickapi/types';
import { Card, CardHeader, CardTitle, CardContent, Input, Button, Badge, LoadingState } from '@/components/ui';

export default function ApiRunnerPage() {
  const [apis, setApis] = useState<Api[]>([]);
  const [selectedApiId, setSelectedApiId] = useState<string>('');
  
  const [inputs, setInputs] = useState<Record<string, any>>({});
  const [running, setRunning] = useState(false);
  
  const [logs, setLogs] = useState<ApiExecutionLog[]>([]);
  const [metrics, setMetrics] = useState<ApiMetrics | null>(null);
  
  const [loadingApis, setLoadingApis] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch user APIs on load
  useEffect(() => {
    const fetchApis = async () => {
      try {
        const res = await apiClient.get('/apis');
        setApis(res.data.data.apis);
        if (res.data.data.apis.length > 0) {
          setSelectedApiId(res.data.data.apis[0].id);
        }
      } catch (err) {
        console.error('Failed to load APIs', err);
      } finally {
        setLoadingApis(false);
      }
    };
    fetchApis();
  }, []);

  // Fetch Execution History when API changes
  useEffect(() => {
    if (!selectedApiId) return;

    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const res = await apiClient.get(`/apis/${selectedApiId}/executions`);
        setLogs(res.data.data.logs);
        setMetrics(res.data.data.metrics);
        
        // Reset inputs
        const api = apis.find(a => a.id === selectedApiId);
        if (api) {
          const defaultInputs: Record<string, any> = {};
          api.endpoints[0]?.parameters.forEach(p => {
            defaultInputs[p.name] = p.defaultValue !== undefined ? p.defaultValue : '';
          });
          setInputs(defaultInputs);
        }
      } catch (err) {
        console.error('Failed to fetch history', err);
      } finally {
        setLoadingHistory(false);
      }
    };
    fetchHistory();
  }, [selectedApiId, apis]);

  const selectedApi = apis.find(a => a.id === selectedApiId);
  const endpoint = selectedApi?.endpoints[0];

  const handleRunApi = async () => {
    if (!selectedApi) return;
    setRunning(true);
    
    try {
      await apiClient.post(`/apis/${selectedApi.id}/execute`, inputs, {
        headers: {
          Authorization: `Bearer ${selectedApi.apiToken}`
        }
      });
      // Re-fetch history to see the new log
      const res = await apiClient.get(`/apis/${selectedApi.id}/executions`);
      setLogs(res.data.data.logs);
      setMetrics(res.data.data.metrics);
    } catch (error: any) {
      console.error('Execution failed', error);
      // In case of error, fetch history anyway to show the failed log
      const res = await apiClient.get(`/apis/${selectedApi.id}/executions`);
      setLogs(res.data.data.logs);
      setMetrics(res.data.data.metrics);
    } finally {
      setRunning(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success': return <Badge variant="success">Success</Badge>;
      case 'failed': return <Badge variant="danger">Failed</Badge>;
      case 'running': return <Badge variant="brand">Running</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  if (loadingApis) return <LoadingState text="Loading API Runner..." className="min-h-[60vh]" />;
  if (apis.length === 0) return (
    <div className="text-center py-20 text-text-secondary">
      <h2 className="text-xl font-bold mb-2">No APIs Found</h2>
      <p>You need to generate an API from a browser recording first.</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Header & Selector */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">API Runner</h1>
          <p className="text-text-secondary text-sm">Execute your generated browser APIs securely.</p>
        </div>
        <div className="w-full md:w-72">
          <select
            value={selectedApiId}
            onChange={(e) => setSelectedApiId(e.target.value)}
            className="w-full bg-background-elevated border border-border rounded-lg px-4 py-2.5 text-sm text-text-primary font-medium focus:outline-none focus:border-brand-primary"
          >
            {apis.map(api => (
              <option key={api.id} value={api.id}>{api.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form & Metrics */}
        <div className="lg:col-span-5 space-y-6">
          
          <Card className="border-border-brand bg-brand-primary-light/5">
            <CardHeader>
              <CardTitle>Execution Parameters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {endpoint?.parameters.length ? (
                endpoint.parameters.map((param) => (
                  <div key={param.name}>
                    <label className="block text-sm font-medium text-text-primary mb-1.5 flex justify-between">
                      <span>{param.name}</span>
                      {param.required && <span className="text-xs text-status-danger">*</span>}
                    </label>
                    <Input 
                      type={param.type === 'number' ? 'number' : 'text'}
                      placeholder={param.example ? String(param.example) : `Enter ${param.name}...`}
                      value={inputs[param.name] || ''}
                      onChange={(e) => setInputs({...inputs, [param.name]: e.target.value})}
                    />
                    {param.description && <p className="text-xs text-text-secondary mt-1">{param.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-secondary py-4 text-center">This API requires no input parameters.</p>
              )}

              <Button 
                variant="primary" 
                className="w-full h-11 text-base mt-2" 
                onClick={handleRunApi}
                isLoading={running}
              >
                Run API
              </Button>
            </CardContent>
          </Card>

          {metrics && (
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-background-surface">
                <CardContent className="p-4">
                  <p className="text-xs text-text-secondary uppercase font-semibold">Total Runs</p>
                  <p className="text-2xl font-mono font-bold text-text-primary mt-1">{metrics.totalExecutions}</p>
                </CardContent>
              </Card>
              <Card className="bg-background-surface">
                <CardContent className="p-4">
                  <p className="text-xs text-text-secondary uppercase font-semibold">Success Rate</p>
                  <p className="text-2xl font-mono font-bold text-status-success mt-1">
                    {metrics.totalExecutions > 0 ? Math.round((metrics.successfulRuns / metrics.totalExecutions) * 100) : 0}%
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

        </div>

        {/* Right Column: Execution History & Response Viewer */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="h-full min-h-[600px] flex flex-col bg-background-surface">
            <CardHeader className="border-b border-border">
              <CardTitle>Execution History</CardTitle>
            </CardHeader>
            
            <div className="flex-1 overflow-y-auto">
              {loadingHistory ? (
                <div className="p-8 text-center text-text-secondary">Loading history...</div>
              ) : logs.length === 0 ? (
                <div className="p-12 text-center text-text-secondary">
                  <div className="w-16 h-16 bg-background-elevated rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  </div>
                  <h3 className="font-semibold text-text-primary">No Executions Yet</h3>
                  <p className="text-sm mt-1">Run this API to see the results here.</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {logs.map(log => (
                    <div key={log.id} className="p-5 hover:bg-background-elevated transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {getStatusBadge(log.status)}
                          <span className="text-xs font-mono text-text-secondary">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-xs font-mono font-medium text-text-primary">
                          {log.durationMs} ms
                        </div>
                      </div>

                      {/* Visual Product Cards for Search Results */}
                      {(log.responseBody as any)?.data?.extractedData?.pageType === 'search_results' && Array.isArray((log.responseBody as any).data.extractedData.searchResults) && (
                        <div className="mb-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {(log.responseBody as any).data.extractedData.searchResults.map((product: any, idx: number) => (
                            <div key={idx} className="bg-background-surface rounded-xl border border-border p-4 flex flex-col gap-3 hover:border-brand-primary/50 transition-all shadow-sm group">
                              <div className="flex gap-4">
                                {product.imageUrl ? (
                                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-white shrink-0 border border-border/50">
                                    <img src={product.imageUrl} alt={product.productName || 'Product'} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" />
                                  </div>
                                ) : (
                                  <div className="w-20 h-20 rounded-lg bg-background-elevated shrink-0 border border-border/50 flex items-center justify-center">
                                    <span className="text-xs text-text-secondary">No Image</span>
                                  </div>
                                )}
                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                  <h4 className="text-sm font-semibold text-text-primary line-clamp-2 leading-tight" title={product.productName}>
                                    {product.productName || 'Unnamed Product'}
                                  </h4>
                                  {product.price && (
                                    <p className="text-sm font-bold text-brand-primary mt-1.5">{product.price}</p>
                                  )}
                                  {product.availability && (
                                    <div className="mt-1.5">
                                      <Badge variant="neutral" className="text-[10px] uppercase tracking-wider">{product.availability}</Badge>
                                    </div>
                                  )}
                                </div>
                              </div>
                              {product.productUrl && (
                                <div className="mt-auto pt-2 border-t border-border/50">
                                  <a href={product.productUrl} target="_blank" rel="noreferrer" className="text-xs font-medium text-brand-primary hover:text-brand-primary-light flex items-center gap-1 transition-colors">
                                    View on Website
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                                  </a>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="bg-[#0D1117] rounded-md border border-[#30363D] overflow-hidden">
                        <div className="px-3 py-1.5 bg-[#161B22] border-b border-[#30363D] flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase text-[#8B949E] font-semibold tracking-wider">Response Body</span>
                          <span className={`text-[10px] font-mono font-bold ${log.responseCode === 200 ? 'text-[#3FB950]' : 'text-[#F85149]'}`}>
                            <Badge variant={log.responseCode === 200 ? 'success' : 'danger'}>
                              {log.responseCode || (log.status === 'success' ? 200 : 500)}
                            </Badge>
                          </span>
                        </div>
                        <pre className="p-4 text-xs font-mono text-[#E6EDF3] overflow-x-auto">
                          {log.responseBody ? JSON.stringify(log.responseBody, null, 2) : (log.errorMessage || 'No response data')}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
        
      </div>
    </div>
  );
}
