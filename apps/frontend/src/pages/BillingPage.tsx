import React, { useEffect, useState } from 'react';
import { billingApi, Plan } from '../api/billing';
import { useAuthStore } from '../store/auth.store';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

export default function BillingPage() {
  const { user } = useAuthStore();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    billingApi.getPlans().then(setPlans).finally(() => setLoading(false));
  }, []);

  const currentPlan = user?.tenant?.plan || 'free';

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Billing</h1>
      <p className="text-gray-500 text-sm mb-8">Current plan: <span className="font-medium capitalize text-brand-600">{currentPlan}</span></p>

      {loading ? (
        <div className="text-center text-gray-500">Loading plans...</div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentPlan;
            return (
              <div key={plan.id} className={`card p-6 flex flex-col ${isCurrent ? 'ring-2 ring-brand-500' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
                  {isCurrent && <Badge variant="success">Current</Badge>}
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-4">
                  {plan.price === null ? 'Custom' : plan.price === 0 ? 'Free' : `$${plan.price}/mo`}
                </p>
                <ul className="space-y-2 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-green-500 mt-0.5">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={isCurrent ? 'secondary' : 'primary'}
                  disabled={isCurrent}
                  className="w-full"
                >
                  {isCurrent ? 'Current Plan' : plan.price === null ? 'Contact Sales' : 'Upgrade'}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
