'use client';

import { useState, useEffect } from 'react';
import { supabaseClient } from '@/lib/supabaseClient';

interface User {
  id: string;
  email: string;
  role: 'admin' | 'mentor';
  display_name: string | null;
  github_username: string | null;
}

export default function UserRoleManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    const { data, error } = await supabaseClient
      .from('user_profiles')
      .select(`
        id,
        role,
        display_name,
        github_username,
        auth_users:id (email)
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setUsers(data.map(user => ({
        id: user.id,
        email: (user as any).auth_users?.email || 'Unknown',
        role: user.role,
        display_name: user.display_name,
        github_username: user.github_username,
      })));
    }
    setLoading(false);
  }

  async function updateUserRole(userId: string, newRole: 'admin' | 'mentor') {
    const { error } = await supabaseClient
      .from('user_profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (!error) {
      await loadUsers(); // Refresh the list
    }
  }

  if (loading) return <div>Loading users...</div>;

  return (
    <div style={{ marginTop: 32 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>User Role Management</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {users.map((user) => (
          <div
            key={user.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: 16,
              border: '1px solid rgba(148,163,184,0.3)',
              borderRadius: 8,
              backgroundColor: 'rgba(15,23,42,0.5)',
            }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{user.display_name || user.email}</div>
              <div style={{ fontSize: 12, color: 'rgba(148,163,184,0.8)' }}>
                {user.email} • {user.github_username || 'No GitHub'}
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  fontSize: 12,
                  backgroundColor: user.role === 'admin' ? '#DC2626' : '#059669',
                  color: 'white',
                }}
              >
                {user.role}
              </span>
              
              <select
                value={user.role}
                onChange={(e) => updateUserRole(user.id, e.target.value as 'admin' | 'mentor')}
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  border: '1px solid rgba(148,163,184,0.3)',
                  backgroundColor: 'rgba(15,23,42,0.8)',
                  color: 'white',
                }}
              >
                <option value="mentor">Mentor</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
