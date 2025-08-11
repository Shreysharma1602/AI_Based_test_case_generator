import React, { useState } from 'react';
import { Copy, GitPullRequest, CheckCircle, AlertCircle, Code, Download, ExternalLink } from 'lucide-react';
import { TestCaseCode as TestCaseCodeType, GitHubConfig } from '../types';
import GitHubService from '../services/githubService';

interface TestCaseCodeProps {
  testCaseCode: TestCaseCodeType | null;
  githubConfig: GitHubConfig | null;
  onCopyCode: () => void;
  onNextStep?: () => void;
  showNextStepButton?: boolean;
}

const TestCaseCode: React.FC<TestCaseCodeProps> = ({ 
  testCaseCode, 
  githubConfig, 
  onCopyCode,
  onNextStep,
  showNextStepButton = false
}) => {
  const [isCreatingPR, setIsCreatingPR] = useState(false);
  const [prUrl, setPrUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (testCaseCode) {
      navigator.clipboard.writeText(testCaseCode.code);
      setCopied(true);
      onCopyCode();
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCreatePR = async () => {
    if (!testCaseCode || !githubConfig) return;

    setIsCreatingPR(true);
    setError(null);

    try {
      const githubService = new GitHubService(githubConfig.token);
      const prUrl = await githubService.createPullRequest(
        githubConfig,
        `Add test case: ${testCaseCode.fileName}`,
        `This PR adds automated test cases for ${testCaseCode.fileName}.\n\nGenerated using AI-powered test case generator.`,
        [{
          path: `tests/${testCaseCode.fileName}`,
          content: testCaseCode.code
        }]
      );
      
      setPrUrl(prUrl);
    } catch (err) {
      setError('Failed to create pull request. Please check your GitHub token permissions.');
      console.error(err);
    } finally {
      setIsCreatingPR(false);
    }
  };

  if (!testCaseCode) {
    return (
      <div className="glass-card rounded-3xl p-12">
        <div className="text-center">
          <Code className="w-20 h-20 mx-auto mb-6 text-gray-300" />
          <h3 className="text-2xl font-bold text-gray-900 mb-4">No Test Code Generated</h3>
          <p className="text-gray-600">Select a test case summary to generate comprehensive test code.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-3xl shadow-2xl overflow-hidden">
      <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-gradient-to-r from-primary-500 to-secondary-500 mr-4">
              <Code className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Generated Test Code</h3>
              <p className="text-gray-600 mt-1">
                {testCaseCode.fileName} • {testCaseCode.framework}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={handleCopyCode}
              className="flex items-center px-4 py-2 bg-white/80 backdrop-blur-sm text-gray-700 rounded-xl hover:bg-white hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-all duration-300 font-medium border border-gray-200"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Code
                </>
              )}
            </button>
            
            {githubConfig && (
              <button
                onClick={handleCreatePR}
                disabled={isCreatingPR}
                className="flex items-center px-4 py-2 btn-primary text-white rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 font-medium"
              >
                {isCreatingPR ? (
                  <>
                    <div className="loading-spinner mr-2"></div>
                    Creating PR...
                  </>
                ) : (
                  <>
                    <GitPullRequest className="w-4 h-4 mr-2" />
                    Create PR
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border-b border-red-200">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
            <span className="text-sm text-red-700 font-medium">{error}</span>
          </div>
        </div>
      )}

      {prUrl && (
        <div className="p-4 bg-green-50 border-b border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
              <span className="text-sm text-green-700 font-medium">Pull request created successfully!</span>
            </div>
            <a
              href={prUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-sm text-green-600 hover:text-green-700 font-medium transition-colors duration-200"
            >
              <ExternalLink className="w-4 h-4 mr-1" />
              View PR
            </a>
          </div>
        </div>
      )}

      {testCaseCode.dependencies && testCaseCode.dependencies.length > 0 && (
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Download className="w-5 h-5 mr-2 text-primary-600" />
            Required Dependencies
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {testCaseCode.dependencies.map((dep, index) => (
              <div
                key={index}
                className="px-3 py-2 bg-white rounded-lg border border-blue-200 text-center"
              >
                <span className="text-sm font-medium text-blue-800">{dep}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-blue-100 rounded-lg">
            <p className="text-xs text-blue-700">
              <strong>Installation:</strong> Run <code className="bg-blue-200 px-1 rounded">npm install {testCaseCode.dependencies.join(' ')}</code> to install these dependencies.
            </p>
          </div>
        </div>
      )}

      <div className="p-6">
        <div className="code-block rounded-2xl p-6 overflow-x-auto">
          <pre className="text-sm text-gray-100 leading-relaxed">
            <code>{testCaseCode.code}</code>
          </pre>
        </div>
      </div>

      {showNextStepButton && onNextStep && (
        <div className="p-6 border-t border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
          <div className="flex justify-center">
            <button
              onClick={onNextStep}
              className="flex items-center px-8 py-4 btn-primary text-white rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-300 font-semibold text-lg"
            >
              <CheckCircle className="w-5 h-5 mr-3" />
              Complete & Finish
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestCaseCode;