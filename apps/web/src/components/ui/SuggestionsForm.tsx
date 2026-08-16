import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './Card';
import { Input } from './Input';
import { HttpMethod, ApiParameter } from '@clickapi/types';

interface SuggestionsFormProps {
  apiName: string;
  setApiName: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  method: HttpMethod;
  setMethod: (v: HttpMethod) => void;
  parameters: ApiParameter[];
  setParameters: (params: ApiParameter[]) => void;
}

export function SuggestionsForm({
  apiName, setApiName,
  description, setDescription,
  method, setMethod,
  parameters, setParameters
}: SuggestionsFormProps) {
  
  const handleParamChange = (index: number, field: keyof ApiParameter, value: any) => {
    const newParams = [...parameters];
    newParams[index] = { ...newParams[index], [field]: value } as ApiParameter;
    setParameters(newParams);
  };

  return (
    <Card className="border-border-subtle bg-background-surface">
      <CardHeader>
        <CardTitle className="text-lg">API Configuration Suggestions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input 
            label="API Name" 
            value={apiName} 
            onChange={e => setApiName(e.target.value)} 
          />
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">HTTP Method</label>
            <select 
              value={method} 
              onChange={e => setMethod(e.target.value as HttpMethod)}
              className="w-full bg-background-elevated border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
          </div>
        </div>

        <Input 
          label="Description" 
          value={description} 
          onChange={e => setDescription(e.target.value)} 
        />

        {parameters.length > 0 && (
          <div className="space-y-3 pt-3 border-t border-border-subtle">
            <h4 className="text-sm font-medium text-text-primary">Suggested Parameters</h4>
            <div className="grid grid-cols-1 gap-3">
              {parameters.map((param, idx) => (
                <div key={idx} className="flex flex-wrap items-start gap-3 p-3 rounded-lg border border-border-subtle bg-background-elevated">
                  <div className="flex-1 min-w-[150px]">
                    <Input 
                      value={param.name} 
                      onChange={e => handleParamChange(idx, 'name', e.target.value)} 
                      placeholder="Parameter Name"
                      className="h-9"
                    />
                  </div>
                  <div className="w-32">
                    <select 
                      value={param.type}
                      onChange={e => handleParamChange(idx, 'type', e.target.value)}
                      className="w-full h-9 bg-background border border-border rounded-lg px-2 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
                    >
                      <option value="string">String</option>
                      <option value="number">Number</option>
                      <option value="boolean">Boolean</option>
                    </select>
                  </div>
                  <div className="flex-1 min-w-[150px]">
                    <Input 
                      value={param.description || ''} 
                      onChange={e => handleParamChange(idx, 'description', e.target.value)} 
                      placeholder="Description"
                      className="h-9"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
