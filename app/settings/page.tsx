"use client";

import ProtectedRoute from "@/components/ProtectedRoute";

export default function SettingsPage() {
    return (
      <ProtectedRoute>
        <div>
          <h1 className="text-3xl font-bold mb-6">Settings</h1>
    
          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold mb-4">Preferences</h2>
    
            <p className="text-gray-600">
              Notification rules, thresholds, device pairing, and user preferences
              will appear here.
            </p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }
  