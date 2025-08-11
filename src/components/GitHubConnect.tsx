import React, { useState } from 'react';
import { Github, Search, AlertCircle, Lock, Zap } from 'lucide-react';
import { RepositoryInfo } from '../types';

interface GitHubConnectProps {
  onRepositoryConnected: (repoInfo: RepositoryInfo, token: string) => void;
}

const GitHubConnect: React.FC<GitHubConnectProps> = ({ onRepositoryConnected }) => {
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // In a real app, you would validate the token and fetch repo info here
      // For demo purposes, we'll simulate this
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const repoInfo: RepositoryInfo = {
        name: repo,
        owner: owner,
        description: 'Sample repository for test case generation',
        defaultBranch: 'main',
        language: 'JavaScript',
      };

      onRepositoryConnected(repoInfo, token);
    } catch (err) {
      setError('Failed to connect to repository. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center pulse-glow">
            <Github className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Connect Your Repository</h2>
          <p className="text-gray-600">Securely connect to your GitHub repository to get started</p>
        </div>

        <form onSubmit={handleConnect} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="owner" className="block text-sm font-semibold text-gray-700 mb-2">
                Repository Owner
              </label>
              <input
                type="text"
                id="owner"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="username or organization"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                required
              />
            </div>

            <div>
              <label htmlFor="repo" className="block text-sm font-semibold text-gray-700 mb-2">
                Repository Name
              </label>
              <input
                type="text"
                id="repo"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="repository-name"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="token" className="block text-sm font-semibold text-gray-700 mb-2">
              <div className="flex items-center">
                <Lock className="w-4 h-4 mr-2" />
                GitHub Personal Access Token
              </div>
            </label>
            <input
              type="password"
              id="token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 bg-white/80 backdrop-blur-sm"
              required
            />
            <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-xs text-blue-700">
                <strong>Secure Connection:</strong> Create a token with repo access at{' '}
                <a 
                  href="https://github.com/settings/tokens" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-primary-600 hover:text-primary-700 underline font-medium"
                >
                  GitHub Settings
                </a>
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-center p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
              <span className="text-sm text-red-700 font-medium">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center px-6 py-4 btn-primary text-white rounded-xl hover:transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-300 font-semibold text-lg"
          >
            {isLoading ? (
              <>
                <div className="loading-spinner mr-3"></div>
                Connecting to Repository...
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-3" />
                Connect Repository
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="flex items-center justify-center text-sm text-gray-600">
              <Lock className="w-4 h-4 mr-2 text-primary-500" />
              Secure & Private
            </div>
            <div className="flex items-center justify-center text-sm text-gray-600">
              <Zap className="w-4 h-4 mr-2 text-primary-500" />
              Lightning Fast
            </div>
            <div className="flex items-center justify-center text-sm text-gray-600">
              <Github className="w-4 h-4 mr-2 text-primary-500" />
              GitHub Native
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GitHubConnect;