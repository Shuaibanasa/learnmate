
import { createServer } from 'node:http';
import { prepareMcp } from './cors.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const DJANGO_API = 'http://127.0.0.1:8000/api/resources/';

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? 'http://127.0.0.1:8000';

function createMcpServer() {
  const server = new Server(
    {
      name: 'learning-resource-assistant',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // Tell the AI which tools are available.
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'search_resources',
        description: 'Find learning resources using a topic, keyword, category, or difficulty level. Search broadly when the user describes a learning goal. Do not provide unnecessary restrictive filters.',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Topic to search for in resource titles and descriptions.',
            },
            category: {
              type: 'string',
              description: 'Resource category, such as Django, Python, or JavaScript.',
            },
            level: {
              type: 'string',
              description: 'Difficulty level, such as Beginner or Advanced.',
            },
          },
        },
      },
    ],
  }));

  // Execute the tool when the AI calls it.
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (params.name !== 'search_resources') {
      return {
        isError: true,
        content: [{ type: 'text', text: 'Unknown tool.' }],
      };
    }

    const args = params.arguments ?? {};
    const url = new URL(DJANGO_API);

    if (args.query) url.searchParams.set('q', args.query);
    if (args.category) url.searchParams.set('category', args.category);
    if (args.level) url.searchParams.set('level', args.level);

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Django API returned ${response.status}`);
      }

      const data = await response.json();

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(data.resources),
          },
        ],
      };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: 'text', text: error.message }],
      };
    }
  });

  return server;
}

// Expose the MCP server over HTTP.
const httpServer = createServer(async (request, response) => {
  const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;

  if (pathname !== '/mcp') {
    response.writeHead(404).end('Not found');
    return;
  }

 if (prepareMcp(request, response, ALLOWED_ORIGIN)) {
  return;
  }
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  response.on('close', () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response);
  } catch (error) {
    console.error(error);

    if (!response.headersSent) {
      response.writeHead(500).end('Internal server error');
    }
  }
});

httpServer.listen(7108, () => {
  console.log('MCP server running at http://127.0.0.1:7108/mcp');
});
