'use client';

import { useState } from 'react';
import { User, LogOut } from 'lucide-react';
import { useStore } from '@/store/useStore';

export default function AccountPage() {
  const { user, setUser, wishlist, cart } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({ name: name || 'Valued Customer', email: email || 'customer@rdcomputers.lk', phone: phone || '077 000 0000' });
  };

  if (user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#D71920] text-white flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-xl">{user.name}</h1>
                <p className="text-xs text-gray-500">{user.email} • {user.phone}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setUser(null)}
              className="text-xs text-red-600 font-semibold flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2 text-center">
            <div className="p-4 rounded-xl bg-[#F4F5F7]">
              <p className="font-heading font-bold text-2xl text-[#D71920]">{wishlist.length}</p>
              <p className="text-xs text-gray-600">Saved Wishlist Items</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F4F5F7]">
              <p className="font-heading font-bold text-2xl text-[#101114]">{cart.reduce((s, i) => s + i.quantity, 0)}</p>
              <p className="text-xs text-gray-600">Items in Cart</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex gap-2 mb-6 bg-[#F4F5F7] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold ${mode === 'login' ? 'bg-white shadow text-[#101114]' : 'text-gray-500'}`}
          >
            Customer Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold ${mode === 'register' ? 'bg-white shadow text-[#101114]' : 'text-gray-500'}`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          {mode === 'register' && (
            <input
              type="tel"
              placeholder="Mobile Number (e.g. 077 393 5750)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
            />
          )}
          <input
            type="password"
            required
            placeholder="Password (Demo UI)"
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          <button type="submit" className="w-full py-3 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm">
            {mode === 'login' ? 'Sign In (Frontend Demo)' : 'Register Account (Frontend Demo)'}
          </button>
        </form>
      </div>
    </div>
  );
}
