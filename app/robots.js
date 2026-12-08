// Robots and Content-Signal Policy (aligned with /rsl.xml):
// - Permits search indexing and live AI answer retrieval (search=yes, ai-input=yes).
// - Prohibits bulk foundation-model training scrapes (ai-train=no).
// - Opens /.well-known/* discovery manifests (mcp.json, agent-card.json, agent.json, api-catalog, security.txt),
//   OpenAPI 3.1 (/openapi.json), REST v1 (/api/v1/), Streamable HTTP MCP (/api/mcp), and /llms*.txt.
export default function robots() {
  const aiSearchAllowPaths = [
    '/',
    '/.well-known/',
    '/.well-known/mcp.json',
    '/.well-known/brand-facts.json',
    '/.well-known/agent-card.json',
    '/.well-known/agent.json',
    '/.well-known/api-catalog',
    '/.well-known/security.txt',
    '/openapi.json',
    '/api/v1/',
    '/api/mcp',
    '/developers',
    '/mcp',
    '/llms.txt',
    '/llms-full.txt',
    '/videos',
    '/videos/',
    '/images/'
  ];
  const contentSignalDirective = {
    'Content-Signal': 'search=yes, ai-input=yes, ai-train=no',
  };
  const protectedDisallows = [
    '/private/',
    '/api/chat',
    '/api/voice',
    '/dashboard',
    '/vip-dispatch',
    '/vip-dispatch.html',
    '/dispatch',
    '/dispatch.html',
    '/warranty-dispatch',
    '/warranty-dispatch.html',
    '/videos/chris-avatar*',
    '/audio/',
    '/sample-report/',
    '/blog?*',
    '/*?q=*',
    '/dossiers',
    '/dossiers/',
    '/warranty-dossiers',
    '/warranty-dossiers/',
    '/studio',
    '/checkout/',
    '/community-dispatch.html',
    '/email-templates/'
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/.well-known/', '/.well-known/brand-facts.json', '/.well-known/agent-card.json', '/.well-known/agent.json', '/.well-known/security.txt', '/openapi.json', '/api/v1/', '/api/mcp', '/developers', '/mcp', '/llms.txt', '/llms-full.txt', '/videos', '/videos/'],
        disallow: protectedDisallows,
        other: contentSignalDirective,
      },
      {
        userAgent: 'Googlebot-Video',
        allow: ['/videos', '/videos/'],
        disallow: ['/videos/chris-avatar*', '/sample-report/'],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: ['/', '/images/', '/favicon.ico', '/icon-48x48.png', '/icon-96x96.png', '/icon-192x192.png', '/apple-touch-icon.png'],
        disallow: ['/sample-report/'],
      },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-SearchBot',
          'Claude-User',
          'anthropic-ai',
          'PerplexityBot',
          'Perplexity-User',
          'GrokBot',
          'xAI-Bot',
          'xAI-Crawler',
          'Google-Extended',
          'Applebot',
          'Applebot-Extended',
          'Bingbot',
          'DuckAssistBot',
          'Meta-ExternalAgent',
          'Meta-ExternalFetcher',
          'Amazonbot'
        ],
        allow: aiSearchAllowPaths,
        disallow: protectedDisallows,
        other: contentSignalDirective,
      },
      {
        userAgent: [
          'AhrefsBot',
          'SemrushBot',
          'DotBot',
          'MJ12bot',
          'PetalBot',
          'Bytespider',
          'DataForSeoBot',
          'CCBot',
          'BLEXBot',
          'YandexBot',
          'Baiduspider',
          'Sogou',
          'Exabot',
          'TurnitinBot',
          'ZoominfoBot',
          'Barkrowler',
          'Seekport',
          'SEOkicks'
        ],
        disallow: '/',
      },
    ],
    sitemap: [
      'https://www.fhinspectionsatl.com/sitemap.xml',
      'https://www.fhinspectionsatl.com/sitemap-images.xml',
      'https://www.fhinspectionsatl.com/sitemap-video.xml',
    ],
  };
}
