import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-brand-50">
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <span className="text-2xl font-bold text-brand-700">Convvert</span>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm px-4 py-2 rounded-lg">Get started free</Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Transform any data format<br />
          <span className="text-brand-600">in seconds</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10">
          Convvert is a powerful data mapping SaaS that lets you define schemas, create field mappings,
          and convert CSV, JSON, XML and PDF files with validation and error reporting.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-3 rounded-xl">
            Start for free →
          </Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3 rounded-xl">
            Sign in
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {[
            { icon: '🗂️', title: 'Schema Builder', desc: 'Define your target schema with typed fields, validation rules, and required constraints.' },
            { icon: '🔗', title: 'Visual Mapper', desc: 'Connect source fields to target fields visually. Support for copy, cast, concat, and constant expressions.' },
            { icon: '⚡', title: 'Instant Convert', desc: 'Upload any file, select a mapping template, and get your converted output in seconds.' },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <span className="text-3xl mb-3 block">{f.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
