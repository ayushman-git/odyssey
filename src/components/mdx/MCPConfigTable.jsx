import React from 'react';

const MCPConfigTable = () => {
  const scenarios = [
    {
      scenario: "Remote server",
      config: "https://mcp.your-domain.com/mcp",
      notes: "Most clients, including ChatGPT, Claude and Cursor, accept the address directly and handle the login. Needs HTTPS."
    },
    {
      scenario: "Local HTTP (dev)",
      config: "http://localhost:3000/mcp",
      notes: "Connect with the MCP Inspector, or any client that runs on your own machine. Hosted clients cannot reach localhost."
    },
    {
      scenario: "STDIO-only client",
      config: "npx mcp-remote https://mcp.your-domain.com/mcp",
      notes: "A bridge for clients that can only start a local command. It opens the browser for the login."
    },
    {
      scenario: "Local STDIO server",
      config: "node ./stdio.js",
      notes: "No HTTP and no OAuth. Needs a small entry file of its own, and takes its credentials from environment variables."
    },
    {
      scenario: "LangGraph / Agentic AI",
      config: "new MultiServerMCPClient({ mcpServers: { ... }})",
      notes: "Takes both remote addresses and local commands, and turns their tools into LangChain tools."
    }
  ];

  return (
    <div className="w-full my-8">
      {/* Desktop view - Table */}
      <div className="hidden md:block overflow-x-auto">
        <div className="min-w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                    Scenario
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                    Config Example
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {scenarios.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {item.scenario}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                      <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs font-mono break-all">
                        {item.config}
                      </code>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {item.notes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile view - Stacked cards */}
      <div className="block md:hidden space-y-4">
        {scenarios.map((item, index) => (
          <div key={index} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 shadow-sm">
            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
              {item.scenario}
            </h4>
            <div className="mb-3">
              <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-xs font-mono break-all block">
                {item.config}
              </code>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {item.notes}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MCPConfigTable;
