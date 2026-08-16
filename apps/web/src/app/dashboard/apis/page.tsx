'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Api } from '@clickapi/types';
import { 
  Button, Card, CardContent, Badge, Table, Column, 
  Dropdown, DropdownItem, ConfirmDialog, LoadingState, Input, Pagination 
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';

export default function MyApisPage() {
  const router = useRouter();
  const { addToast } = useToast();
  
  const [apis, setApis] = useState<Api[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Pagination
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  
  // Modals
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => Promise<void>;
  }>({ open: false, title: '', description: '', action: async () => {} });

  const fetchApis = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/apis');
      setApis(res.data.data.apis || []);
    } catch (err) {
      addToast({ title: 'Error', description: 'Failed to load APIs', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApis();
  }, []);

  // Derived state for filtered APIs
  const filteredApis = useMemo(() => {
    return apis.filter(api => {
      const matchesSearch = api.name.toLowerCase().includes(search.toLowerCase()) || 
                            api.endpoints[0]?.path.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'All' || api.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [apis, search, statusFilter]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const paginatedApis = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return filteredApis.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredApis, page]);

  // Statistics
  const stats = useMemo(() => {
    const total = apis.length;
    const active = apis.filter(a => a.status === 'active').length;
    const archived = apis.filter(a => a.status === 'archived').length;
    const totalExecutions = apis.reduce((acc, a) => acc + (a.executionCount || 0), 0);
    return { total, active, archived, totalExecutions };
  }, [apis]);

  // Actions
  const handleBulkAction = async (action: 'archive' | 'delete' | 'disable' | 'enable') => {
    setConfirmDialog({
      open: true,
      title: `Confirm Bulk ${action.charAt(0).toUpperCase() + action.slice(1)}`,
      description: `Are you sure you want to ${action} ${selectedIds.size} selected APIs?`,
      action: async () => {
        try {
          await apiClient.post('/apis/bulk', { action, apiIds: Array.from(selectedIds) });
          addToast({ title: 'Success', description: `Successfully ${action}d APIs`, variant: 'success' });
          setSelectedIds(new Set());
          fetchApis();
        } catch (e) {
          addToast({ title: 'Error', description: `Failed to ${action} APIs`, variant: 'destructive' });
        }
      }
    });
  };

  const handleSingleAction = async (apiId: string, action: 'archive' | 'delete' | 'disable' | 'enable') => {
    setConfirmDialog({
      open: true,
      title: `Confirm ${action.charAt(0).toUpperCase() + action.slice(1)}`,
      description: `Are you sure you want to ${action} this API?`,
      action: async () => {
        try {
          if (action === 'delete') {
            await apiClient.delete(`/apis/${apiId}`);
          } else {
            const statusMap = { archive: 'archived', disable: 'paused', enable: 'active' };
            await apiClient.patch(`/apis/${apiId}`, { status: statusMap[action] });
          }
          addToast({ title: 'Success', description: `API ${action}d successfully`, variant: 'success' });
          fetchApis();
        } catch (e) {
          addToast({ title: 'Error', description: `Failed to ${action} API`, variant: 'destructive' });
        }
      }
    });
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    addToast({ title: 'Copied!', description: `${type} copied to clipboard`, variant: 'default' });
  };

  // Table Columns
  const columns: Column<Api>[] = [
    {
      key: 'checkbox',
      header: (
        <input 
          type="checkbox" 
          checked={selectedIds.size > 0 && selectedIds.size === paginatedApis.length}
          onChange={(e) => {
            if (e.target.checked) setSelectedIds(new Set(paginatedApis.map(a => a.id)));
            else setSelectedIds(new Set());
          }}
          className="rounded border-border bg-background text-brand-primary focus:ring-brand-primary"
        />
      ) as unknown as string,
      accessor: (api) => (
        <input 
          type="checkbox" 
          checked={selectedIds.has(api.id)}
          onChange={(e) => {
            const newSet = new Set(selectedIds);
            if (e.target.checked) newSet.add(api.id);
            else newSet.delete(api.id);
            setSelectedIds(newSet);
          }}
          className="rounded border-border bg-background text-brand-primary focus:ring-brand-primary"
        />
      ),
      width: 'w-10'
    },
    {
      key: 'name',
      header: 'API Name',
      accessor: (api) => (
        <div
          className="cursor-pointer group"
          onClick={() => router.push(`/dashboard/apis/${api.id}`)}
        >
          <div className="font-semibold text-text-primary group-hover:text-brand-primary transition-colors underline-offset-2 group-hover:underline">{api.name}</div>
          <div className="text-xs text-text-secondary truncate max-w-[200px]">{api.endpoints[0]?.path}</div>
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (api) => (
        <Badge variant={api.status === 'active' ? 'success' : api.status === 'archived' ? 'neutral' : api.status === 'paused' ? 'warning' : 'default'}>
          {api.status}
        </Badge>
      )
    },
    {
      key: 'executions',
      header: 'Executions',
      accessor: (api) => <span className="font-mono text-text-secondary">{api.executionCount || 0}</span>
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      accessor: (api) => {
        const items: DropdownItem[] = [
          { id: 'detail', label: '⚡ Open API Detail', onClick: () => router.push(`/dashboard/apis/${api.id}`) },
          { id: 'publish', label: '🌐 Publish to Marketplace', onClick: () => router.push(`/dashboard/apis/${api.id}`) },
          { id: 'view', label: 'View Documentation', onClick: () => router.push(`/dashboard/apis/${api.id}/docs`) },
          { id: 'run', label: 'Run API', onClick: () => router.push(`/dashboard/runner`) },
          { id: 'copy-end', label: 'Copy Endpoint', onClick: () => copyToClipboard(`https://api.clickapi.app${api.endpoints[0]?.path}`, 'Endpoint') },
          { id: 'copy-tok', label: 'Copy Token', onClick: () => copyToClipboard(api.apiToken, 'Token') },
          { id: 'div1', label: '', isDivider: true },
          api.status === 'active' 
            ? { id: 'disable', label: 'Disable API', onClick: () => handleSingleAction(api.id, 'disable') }
            : { id: 'enable', label: 'Enable API', onClick: () => handleSingleAction(api.id, 'enable') },
          { id: 'archive', label: 'Archive API', onClick: () => handleSingleAction(api.id, 'archive') },
          { id: 'delete', label: 'Delete API', onClick: () => handleSingleAction(api.id, 'delete') },
        ];
        return <Dropdown trigger={<Button variant="ghost" size="sm">•••</Button>} items={items} align="right" />;
      }
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">My APIs</h1>
          <p className="text-text-secondary text-sm">Manage, monitor and organize your generated APIs.</p>
        </div>
        <Button variant="primary" onClick={() => router.push('/dashboard/recordings')}>
          + Generate New API
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-background-surface"><CardContent className="p-4"><p className="text-xs text-text-secondary uppercase font-semibold">Total APIs</p><p className="text-2xl font-bold mt-1">{stats.total}</p></CardContent></Card>
        <Card className="bg-background-surface"><CardContent className="p-4"><p className="text-xs text-text-secondary uppercase font-semibold">Active APIs</p><p className="text-2xl font-bold text-status-success mt-1">{stats.active}</p></CardContent></Card>
        <Card className="bg-background-surface"><CardContent className="p-4"><p className="text-xs text-text-secondary uppercase font-semibold">Archived APIs</p><p className="text-2xl font-bold text-text-tertiary mt-1">{stats.archived}</p></CardContent></Card>
        <Card className="bg-background-surface"><CardContent className="p-4"><p className="text-xs text-text-secondary uppercase font-semibold">Total Executions</p><p className="text-2xl font-mono font-bold mt-1">{stats.totalExecutions}</p></CardContent></Card>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-background-elevated p-4 rounded-xl border border-border">
        
        {/* Bulk Actions (visible only when items selected) */}
        {selectedIds.size > 0 ? (
          <div className="flex items-center gap-3 animate-fade-in w-full md:w-auto">
            <span className="text-sm font-medium text-brand-primary">{selectedIds.size} selected</span>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('enable')}>Enable</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('disable')}>Disable</Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkAction('archive')}>Archive</Button>
            <Button variant="outline" size="sm" className="text-status-danger border-status-danger/30 hover:bg-status-danger/10" onClick={() => handleBulkAction('delete')}>Delete</Button>
          </div>
        ) : (
          <div className="flex flex-1 items-center gap-3 w-full">
            <div className="w-full max-w-xs">
              <Input 
                placeholder="Search APIs..." 
                value={search} 
                onChange={e => setSearch(e.target.value)} 
                className="h-10"
              />
            </div>
            <select 
              value={statusFilter} 
              onChange={e => setStatusFilter(e.target.value)}
              className="h-10 bg-background border border-border rounded-lg px-3 text-sm text-text-primary focus:outline-none focus:border-brand-primary"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Paused">Paused</option>
              <option value="Archived">Archived</option>
            </select>
          </div>
        )}
      </div>

      {/* Main Table */}
      {loading ? (
        <LoadingState text="Loading APIs..." className="min-h-[40vh]" />
      ) : filteredApis.length === 0 ? (
        <Card className="border-border border-dashed bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-background-elevated rounded-full flex items-center justify-center mb-4 border border-border">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-text-tertiary"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
            </div>
            <h3 className="text-lg font-bold text-text-primary">No APIs Found</h3>
            <p className="text-text-secondary mt-1 mb-6 max-w-md">
              {search || statusFilter !== 'All' 
                ? "No APIs match your current filters. Try clearing them to see all your APIs." 
                : "You haven't created any APIs yet. Record a browser workflow to get started."}
            </p>
            {!(search || statusFilter !== 'All') && (
              <Button variant="primary" onClick={() => router.push('/dashboard/recordings')}>
                Generate Your First API
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <Table 
            columns={columns} 
            data={paginatedApis} 
            keyExtractor={api => api.id} 
          />
          <div className="flex justify-end">
            <Pagination 
              page={page} 
              totalPages={Math.ceil(filteredApis.length / PAGE_SIZE)} 
              onPageChange={setPage} 
            />
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog 
        open={confirmDialog.open} 
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        onConfirm={async () => {
          await confirmDialog.action();
          setConfirmDialog({ ...confirmDialog, open: false });
        }}
        title={confirmDialog.title}
        description={confirmDialog.description}
        variant={confirmDialog.title.includes('Delete') ? 'danger' : 'primary'}
      />

    </div>
  );
}
