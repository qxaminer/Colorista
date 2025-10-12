import React from 'react';
import { Check } from 'lucide-react';

interface ProgressStepperProps {
  currentStep: 1 | 2 | 3;
  className?: string;
}

const steps = [
  { id: 1, title: 'Upload Pencils' },
  { id: 2, title: 'Upload Artwork' },
  { id: 3, title: 'View Results' }
];

export default function ProgressStepper({ currentStep, className }: ProgressStepperProps) {
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          const isFuture = step.id > currentStep;
          
          return (
            <React.Fragment key={step.id}>
              {/* Step Circle and Label */}
              <div className="flex flex-col items-center space-y-2">
                <div
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                    isCompleted
                      ? 'bg-slate-600 border-slate-600 text-white'
                      : isCurrent
                      ? 'border-slate-600 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-medium">{step.id}</span>
                  )}
                </div>
                
                <div className="text-center">
                  <p
                    className={`text-sm font-medium transition-colors ${
                      isCompleted || isCurrent
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
              
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="flex-1 mx-4">
                  <div
                    className={`h-0.5 transition-colors ${
                      step.id < currentStep
                        ? 'bg-slate-600'
                        : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
      
      {/* Mobile-optimized compact version */}
      <div className="md:hidden mt-4">
        <div className="flex items-center justify-center space-x-2">
          {steps.map((step, index) => {
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            
            return (
              <React.Fragment key={step.id}>
                <div
                  className={`w-3 h-3 rounded-full transition-colors ${
                    isCompleted
                      ? 'bg-slate-600'
                      : isCurrent
                      ? 'bg-slate-400'
                      : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 h-0.5 transition-colors ${
                      step.id < currentStep
                        ? 'bg-slate-600'
                        : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
        <p className="text-center mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
          Step {currentStep}: {steps[currentStep - 1].title}
        </p>
      </div>
    </div>
  );
}