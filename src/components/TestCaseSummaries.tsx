import React, { useState } from 'react';
import { Clock, Code, FileText, Zap, CheckCircle, Sparkles, Target } from 'lucide-react';
import { TestCaseSummary } from '../types';

interface TestCaseSummariesProps {
  summaries: TestCaseSummary[];
  onGenerateCode: (summary: TestCaseSummary) => void;
  isLoading: boolean;
}

const TestCaseSummaries: React.FC<TestCaseSummariesProps> = ({ 
  summaries, 
  onGenerateCode, 
  isLoading 
}) => {
  const [selectedSummary, setSelectedSummary] = useState<string | null>(null);

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Low':
        return 'complexity-low';
      case 'Medium':
        return 'complexity-medium';
      case 'High':
        return 'complexity-high';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getFrameworkIcon = (framework: string) => {
    switch (framework) {
      case 'Jest':
        return <Code className="w-4 h-4" />;
      case 'Supertest':
        return <FileText className="w-4 h-4" />;
      case 'React Testing Library':
        return <Zap className="w-4 h-4" />;
      case 'Selenium WebDriver':
        return <Target className="w-4 h-4" />;
      default:
        return <Code className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="glass-card rounded-3xl p-12">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center pulse-glow">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">AI is Analyzing Your Code</h3>
          <p className="text-gray-600 mb-6">Our intelligent system is generating comprehensive test case suggestions...</p>
          <div className="flex items-center justify-center">
            <div className="loading-spinner-primary mr-3"></div>
            <span className="text-gray-600 font-medium">This may take a few moments</span>
          </div>
        </div>
      </div>
    );
  }

  if (summaries.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12">
        <div className="text-center">
          <FileText className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-2xl font-bold text-gray-900 mb-4">No Test Cases Found</h3>
          <p className="text-gray-600 mb-4">We couldn't generate test cases for the selected files.</p>
          <p className="text-sm text-gray-500">Try selecting different files or check your repository structure.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-3xl shadow-2xl overflow-hidden">
      <div className="p-8 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
        <div className="flex items-center">
          <div className="p-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-500 mr-4">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">AI-Generated Test Cases</h3>
            <p className="text-gray-600 mt-1">
              {summaries.length} intelligent test case suggestions for your selected files
            </p>
          </div>
        </div>
      </div>
      
      <div className="divide-y divide-gray-100">
        {summaries.map((summary, index) => (
          <div key={summary.id} className="p-6 hover:bg-gradient-to-r hover:from-primary-25 hover:to-secondary-25 transition-all duration-300">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">{index + 1}</span>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mr-4">
                    {summary.title}
                  </h4>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${getComplexityColor(summary.complexity)}`}>
                    {summary.complexity}
                  </span>
                </div>
                
                <p className="text-gray-600 mb-4 leading-relaxed">{summary.description}</p>
                
                <div className="flex items-center space-x-6 text-sm text-gray-500 mb-4">
                  <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-gray-200">
                    {getFrameworkIcon(summary.framework)}
                    <span className="ml-2 font-medium">{summary.framework}</span>
                  </div>
                  
                  <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-gray-200">
                    <Clock className="w-4 h-4 mr-2 text-primary-500" />
                    <span className="font-medium">{summary.estimatedTime}</span>
                  </div>
                  
                  <div className="flex items-center bg-white rounded-lg px-3 py-2 border border-gray-200">
                    <FileText className="w-4 h-4 mr-2 text-primary-500" />
                    <span className="font-medium">{summary.files.length} file{summary.files.length !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                
                {summary.files.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Target Files:</p>
                    <div className="flex flex-wrap gap-2">
                      {summary.files.map((file, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-700 text-xs rounded-full font-medium border border-primary-200"
                        >
                          {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="ml-6">
                <button
                  onClick={() => {
                    setSelectedSummary(summary.id);
                    onGenerateCode(summary);
                  }}
                  disabled={selectedSummary === summary.id}
                  className="flex items-center px-6 py-3 btn-primary text-white rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 font-semibold"
                >
                  {selectedSummary === summary.id ? (
                    <>
                      <div className="loading-spinner mr-3"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Code className="w-5 h-5 mr-2" />
                      Generate Code
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestCaseSummaries;