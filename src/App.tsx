import React, { useState } from 'react';
import { Zap, Github, Code, FileText, CheckCircle, Sparkles, Rocket, Shield, Users } from 'lucide-react';
import GitHubConnect from './components/GitHubConnect';
import FileExplorer from './components/FileExplorer';
import TestCaseSummaries from './components/TestCaseSummaries';
import TestCaseCode from './components/TestCaseCode';
import { RepositoryInfo, GitHubFile, TestCaseSummary, TestCaseCode as TestCaseCodeType, GitHubConfig } from './types';
import AIService from './services/aiService';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<'connect' | 'select' | 'generate' | 'code' | 'complete'>('connect');
  const [repositoryInfo, setRepositoryInfo] = useState<RepositoryInfo | null>(null);
  const [githubToken, setGithubToken] = useState<string>('');
  const [selectedFiles, setSelectedFiles] = useState<GitHubFile[]>([]);
  const [testCaseSummaries, setTestCaseSummaries] = useState<TestCaseSummary[]>([]);
  const [testCaseCode, setTestCaseCode] = useState<TestCaseCodeType | null>(null);
  const [isGeneratingSummaries, setIsGeneratingSummaries] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);

  const handleRepositoryConnected = (repoInfo: RepositoryInfo, token: string) => {
    setRepositoryInfo(repoInfo);
    setGithubToken(token);
    setCurrentStep('select');
  };

  const handleFilesSelected = (files: GitHubFile[]) => {
    console.log('App received files:', files.map(f => f.name));
    setSelectedFiles(files);
  };

  const handleFileSelectionNext = async () => {
    if (selectedFiles.length > 0) {
      setIsGeneratingSummaries(true);
      try {
        const aiService = new AIService();
        const summaries = await aiService.generateTestCaseSummaries(selectedFiles);
        console.log('Generated summaries:', summaries.length);
        setTestCaseSummaries(summaries);
        setCurrentStep('generate');
      } catch (error) {
        console.error('Error generating test case summaries:', error);
      } finally {
        setIsGeneratingSummaries(false);
      }
    }
  };

  const handleGenerateCode = async (summary: TestCaseSummary) => {
    setIsGeneratingCode(true);
    try {
      const aiService = new AIService();
      const code = await aiService.generateTestCaseCode(summary, selectedFiles);
      setTestCaseCode(code);
      setCurrentStep('code');
    } catch (error) {
      console.error('Error generating test case code:', error);
    } finally {
      setIsGeneratingCode(false);
    }
  };

  const handleCopyCode = () => {
    // This could be used for analytics or other purposes
    console.log('Code copied to clipboard');
  };

  const handleNextStep = () => {
    setCurrentStep('complete');
  };

  const getGitHubConfig = (): GitHubConfig | null => {
    if (!repositoryInfo || !githubToken) return null;
    
    return {
      owner: repositoryInfo.owner,
      repo: repositoryInfo.name,
      branch: repositoryInfo.defaultBranch,
      token: githubToken,
    };
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'connect', label: 'Connect', icon: Github },
      { key: 'select', label: 'Select Files', icon: FileText },
      { key: 'generate', label: 'Generate Tests', icon: Zap },
      { key: 'code', label: 'View Code', icon: Code },
      { key: 'complete', label: 'Complete', icon: CheckCircle },
    ];

    return (
      <div className="flex items-center justify-center mb-16">
        <div className="flex items-center space-x-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.key;
            const isCompleted = steps.findIndex(s => s.key === currentStep) > index;
            
            return (
              <div key={step.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={`flex items-center justify-center w-14 h-14 rounded-full transition-all duration-300 ${
                    isActive 
                      ? 'step-indicator-active text-white transform scale-110' 
                      : isCompleted 
                      ? 'step-indicator-completed text-white'
                      : 'step-indicator-inactive text-white'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className={`mt-3 text-sm font-medium transition-colors duration-300 ${
                    isActive || isCompleted ? 'text-white' : 'text-white/70'
                  }`}>
                    {step.label}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-20 h-1 mx-6 rounded-full transition-all duration-300 ${
                    isCompleted ? 'step-connector-completed' : 'step-connector-inactive'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderHeroSection = () => (
    <div className="text-center mb-16 relative">
      <div className="absolute inset-0 hero-pattern opacity-30"></div>
      <div className="relative z-10">
        <div className="flex items-center justify-center mb-6">
          <div className="p-4 rounded-full glass-card mr-4 float-animation">
            <Zap className="w-12 h-12 text-primary-600" />
          </div>
          <h1 className="text-6xl font-bold text-white mb-2">
            Test Case Generator
          </h1>
        </div>
        <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
          Transform your development workflow with AI-powered test case generation. 
          Connect your GitHub repository and let our intelligent system create comprehensive test suites.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mt-12">
          <div className="glass-card rounded-2xl p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center">
              <Rocket className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Lightning Fast</h3>
            <p className="text-gray-600 text-sm">Generate comprehensive test cases in minutes, not hours</p>
          </div>
          
          <div className="glass-card rounded-2xl p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-accent-500 to-primary-500 flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Enterprise Ready</h3>
            <p className="text-gray-600 text-sm">Secure, scalable, and built for professional teams</p>
          </div>
          
          <div className="glass-card rounded-2xl p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-secondary-500 to-accent-500 flex items-center justify-center">
              <Users className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Focused</h3>
            <p className="text-gray-600 text-sm">Collaborate seamlessly with automated PR creation</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-secondary-600 to-accent-600">
      <div className="container mx-auto px-6 py-12">
        {/* Hero Section */}
        {renderHeroSection()}

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Main Content */}
        <div className="max-w-7xl mx-auto">
          {currentStep === 'connect' && (
            <div className="animate-fade-in">
              <GitHubConnect onRepositoryConnected={handleRepositoryConnected} />
            </div>
          )}

          {currentStep === 'select' && repositoryInfo && (
            <div className="animate-slide-up">
              <div className="glass-card rounded-3xl p-8 mb-8">
                <div className="flex items-center mb-6">
                  <div className="p-3 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 mr-4">
                    <Github className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {repositoryInfo.owner}/{repositoryInfo.name}
                    </h2>
                    <p className="text-gray-600 mt-1">{repositoryInfo.description}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <FileExplorer
                    owner={repositoryInfo.owner}
                    repo={repositoryInfo.name}
                    token={githubToken}
                    onFilesSelected={handleFilesSelected}
                    onNextStep={handleFileSelectionNext}
                  />
                </div>
                <div>
                  <div className="glass-card rounded-2xl p-6 h-fit">
                    <div className="flex items-center mb-4">
                      <Sparkles className="w-5 h-5 text-primary-600 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-900">Selected Files</h3>
                    </div>
                    {selectedFiles.length === 0 ? (
                      <div className="text-center py-12">
                        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No files selected yet.</p>
                        <p className="text-sm text-gray-400 mt-1">Choose files from the explorer to get started</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selectedFiles.map((file) => (
                          <div key={file.path} className="flex items-center p-3 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl border border-primary-100">
                            <FileText className="w-4 h-4 text-primary-600 mr-3" />
                            <span className="text-sm font-medium text-gray-700">{file.name}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 'generate' && (
            <div className="animate-fade-in">
              <TestCaseSummaries
                summaries={testCaseSummaries}
                onGenerateCode={handleGenerateCode}
                isLoading={isGeneratingSummaries}
              />
            </div>
          )}

          {currentStep === 'code' && (
            <div className="animate-slide-up">
              <TestCaseCode
                testCaseCode={testCaseCode}
                githubConfig={getGitHubConfig()}
                onCopyCode={handleCopyCode}
                onNextStep={handleNextStep}
                showNextStepButton={true}
              />
            </div>
          )}

          {currentStep === 'complete' && (
            <div className="animate-fade-in">
              <div className="glass-card rounded-3xl p-12 text-center">
                <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-r from-accent-500 to-primary-500 flex items-center justify-center pulse-glow">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  🎉 Test Case Generation Complete!
                </h2>
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                  Your comprehensive test suite has been successfully generated and is ready for deployment.
                </p>
                
                <div className="glass-card rounded-2xl p-8 mb-8 bg-gradient-to-r from-primary-50 to-secondary-50">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">What's Next?</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white font-bold text-lg">1</span>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">Deploy Your Tests</h4>
                      <p className="text-gray-600 text-sm">Copy the generated test code to your project repository</p>
                    </div>
                    <div className="text-center p-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white font-bold text-lg">2</span>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">Install Dependencies</h4>
                      <p className="text-gray-600 text-sm">Set up the required testing frameworks and libraries</p>
                    </div>
                    <div className="text-center p-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-accent-500 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-white font-bold text-lg">3</span>
                      </div>
                      <h4 className="font-semibold text-gray-900 mb-2">Run & Validate</h4>
                      <p className="text-gray-600 text-sm">Execute your tests and ensure everything works perfectly</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <button
                    onClick={() => setCurrentStep('connect')}
                    className="px-8 py-4 bg-white/20 backdrop-blur-sm text-gray-700 rounded-xl hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-300 font-medium border border-white/30"
                  >
                    Start New Project
                  </button>
                  <button
                    onClick={() => setCurrentStep('generate')}
                    className="px-8 py-4 btn-primary text-white rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all duration-300 font-medium"
                  >
                    Generate More Tests
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        {currentStep !== 'connect' && currentStep !== 'complete' && (
          <div className="flex justify-center mt-12 space-x-6">
            <button
              onClick={() => setCurrentStep('connect')}
              className="px-6 py-3 text-white/80 hover:text-white transition-colors duration-300 font-medium"
            >
              ← Back to Connect
            </button>
            {currentStep === 'code' && (
              <button
                onClick={() => setCurrentStep('generate')}
                className="px-6 py-3 text-white/80 hover:text-white transition-colors duration-300 font-medium"
              >
                ← Back to Test Cases
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;