'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Api } from '@clickapi/types';
import { LoadingState, Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';

export default function ApiDocumentationPage() {
  const params = useParams();
  const [api, setApi] = useState<Api | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await apiClient.get(`/apis/${params.id}`);
        setApi(response.data.data.api);
      } catch (error) {
        console.error('Failed to fetch API', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApi();
  }, [params.id]);

  if (loading) return <LoadingState text="Loading documentation..." className="min-h-[60vh]" />;
  if (!api) return <div className="text-center py-20">API not found.</div>;

  const endpoint = api.endpoints[0];
  const baseUrl = 'https://api.clickapi.app';

  const generateExampleBody = () => {
    const body: Record<string, any> = {};
    endpoint?.parameters?.forEach(p => {
      body[p.name] = p.example || (p.type === 'string' ? 'string' : p.type === 'number' ? 0 : true);
    });
    return JSON.stringify(body, null, 2);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">{api.name}</h1>
          <Badge variant="brand" size="md">v{api.version}</Badge>
        </div>
        <p className="text-text-secondary mt-2">{api.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Endpoints & Params */}
        <div className="lg:col-span-2 space-y-8">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-text-primary border-b border-border pb-2">Endpoint</h2>
            <div className="flex items-center bg-background-elevated border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-background border-r border-border font-mono text-sm font-bold text-brand-primary">
                {endpoint?.method}
              </div>
              <div className="px-4 py-3 font-mono text-sm text-text-primary flex-1 truncate">
                {baseUrl}{endpoint?.path}
              </div>
            </div>
            <p className="text-sm text-text-secondary">{endpoint?.description}</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-text-primary border-b border-border pb-2">Authentication</h2>
            <p className="text-sm text-text-secondary">
              This API requires a Bearer token in the Authorization header. 
              <br/>Example: <code className="bg-background-elevated px-1.5 py-0.5 rounded border border-border text-xs text-brand-primary">Authorization: Bearer clk_your_token_here</code>
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-text-primary border-b border-border pb-2">Request Body (JSON)</h2>
            {endpoint?.parameters && endpoint.parameters.length > 0 ? (
              <div className="bg-background-elevated border border-border rounded-lg overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-background border-b border-border text-text-secondary uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Parameter</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Required</th>
                      <th className="px-4 py-3 font-semibold">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {endpoint.parameters.map(param => (
                      <tr key={param.name}>
                        <td className="px-4 py-3 font-mono text-text-primary">{param.name}</td>
                        <td className="px-4 py-3 font-mono text-brand-secondary">{param.type}</td>
                        <td className="px-4 py-3 text-text-secondary">{param.required ? 'Yes' : 'No'}</td>
                        <td className="px-4 py-3 text-text-secondary">{param.description || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-text-secondary">No parameters required.</p>
            )}
          </section>
        </div>

        {/* Right Sidebar: Code Examples */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="bg-[#0D1117] border-border overflow-hidden">
            <CardHeader className="bg-[#161B22] border-b border-border py-3">
              <CardTitle className="text-xs font-mono text-text-secondary uppercase">Example Request (cURL)</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <pre className="p-4 text-xs font-mono text-[#E6EDF3] overflow-x-auto">
{`curl -X ${endpoint?.method} \\
  ${baseUrl}${endpoint?.path} \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json"${endpoint?.parameters?.length ? ` \\\n  -d '${generateExampleBody()}'` : ''}`}
              </pre>
            </CardContent>
          </Card>

          <Card className="bg-[#0D1117] border-border overflow-hidden">
            <CardHeader className="bg-[#161B22] border-b border-border py-3">
              <CardTitle className="text-xs font-mono text-text-secondary uppercase">Example Response</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <pre className="p-4 text-xs font-mono text-[#7EE787] overflow-x-auto">
{`{
  "success": true,
  "data": {
    "result": "Workflow executed successfully",
    "extractedData": {
      "example": "data"
    }
  }
}`}
              </pre>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
