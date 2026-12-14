import React from 'react';
import { ServerCrash, Database, ShieldCheck, HardDrive } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isFirebaseConfigured } from '../firebase/config';
import { useReports } from '../hooks/useReports';

export function SystemHealthPage(): React.ReactElement {
  const { user, authError } = useAuth();
  const { loadState } = useReports();
  
  const isHealthy = isFirebaseConfigured();
  const storageConfigured = !!import.meta.env.VITE_FIREBASE_STORAGE_BUCKET;
  
  let dbStatus = 'Connecting...';
  let dbColor = 'text-warning';
  let dbBg = 'bg-warning/10';
  if (loadState === 'success') { dbStatus = 'Operational'; dbColor = 'text-success'; dbBg = 'bg-success/10'; }
  else if (loadState === 'permission-denied') { dbStatus = 'Permission Denied'; dbColor = 'text-destructive'; dbBg = 'bg-destructive/10'; }
  else if (loadState === 'error') { dbStatus = 'Unavailable'; dbColor = 'text-destructive'; dbBg = 'bg-destructive/10'; }
  else if (loadState === 'not-configured') { dbStatus = 'Not Configured'; dbColor = 'text-destructive'; dbBg = 'bg-destructive/10'; }
  
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Auth */}
        <div className="rounded-lg border bg-card flex items-center gap-4 p-4">
          <div className={`p-3 rounded-full ${user ? 'bg-success/10 text-success' : (authError ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning')}`}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="font-bold text-primary">Authentication</div>
            <div className={`text-sm ${user ? 'text-success' : (authError ? 'text-destructive' : 'text-warning')}`}>
              {user ? 'Operational' : (authError ? 'Permission Denied' : 'Configured')}
            </div>
          </div>
        </div>
        
        {/* Firestore */}
        <div className="rounded-lg border bg-card flex items-center gap-4 p-4">
          <div className={`p-3 rounded-full ${dbBg} ${dbColor}`}>
            <Database size={24} />
          </div>
          <div>
            <div className="font-bold text-primary">Firestore Database</div>
            <div className={`text-sm ${dbColor}`}>
              {dbStatus}
            </div>
          </div>
        </div>
        
        {/* Storage */}
        <div className="rounded-lg border bg-card flex items-center gap-4 p-4">
          <div className={`p-3 rounded-full ${storageConfigured ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            <HardDrive size={24} />
          </div>
          <div>
            <div className="font-bold text-primary">Cloud Storage</div>
            <div className={`text-sm ${storageConfigured ? 'text-success' : 'text-destructive'}`}>
              {storageConfigured ? 'Bucket configured' : 'No bucket configured'}
            </div>
          </div>
        </div>
        
        {/* General System */}
        <div className="rounded-lg border bg-card flex items-center gap-4 p-4">
          <div className={`p-3 rounded-full ${isHealthy ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
            <ServerCrash size={24} />
          </div>
          <div>
            <div className="font-bold text-primary">Core Services</div>
            <div className={`text-sm ${isHealthy ? 'text-success' : 'text-destructive'}`}>
              {isHealthy ? 'Configured' : 'Not Configured'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}