/**
 * Configuration file for repositories to track for contributor statistics
 */

export interface TrackedRepository {
  name: string;
  owner: string;
  repo: string;
  url: string;
  category?: string;
}

export const TRACKED_REPOSITORIES: TrackedRepository[] = [
  // Featured Projects
  { name: 'Hoodie', owner: 'hoodiehq', repo: 'hoodie', url: 'https://github.com/hoodiehq/hoodie', category: 'Featured' },
  { name: 'SimplQ', owner: 'SimplQ', repo: 'simplQ-frontend', url: 'https://github.com/SimplQ/simplQ-frontend', category: 'Featured' },
  { name: 'Ember.js', owner: 'emberjs', repo: 'ember.js', url: 'https://github.com/emberjs/ember.js', category: 'Featured' },
  { name: 'Simple-Icons', owner: 'simple-icons', repo: 'simple-icons', url: 'https://github.com/simple-icons/simple-icons', category: 'Featured' },
  
  // React Ecosystem
  { name: 'React Testing Library', owner: 'testing-library', repo: 'react-testing-library', url: 'https://github.com/testing-library/react-testing-library', category: 'React' },
  { name: 'React Native', owner: 'facebook', repo: 'react-native', url: 'https://github.com/facebook/react-native', category: 'React' },
  { name: 'React', owner: 'facebook', repo: 'react', url: 'https://github.com/facebook/react', category: 'React' },
  { name: 'React Router', owner: 'remix-run', repo: 'react-router', url: 'https://github.com/remix-run/react-router', category: 'React' },
  { name: 'React Three Fiber', owner: 'pmndrs', repo: 'react-three-fiber', url: 'https://github.com/pmndrs/react-three-fiber', category: 'React' },
  
  // Vue Ecosystem
  { name: 'Vue.js', owner: 'vuejs', repo: 'vue', url: 'https://github.com/vuejs/vue', category: 'Vue' },
  { name: 'Pinia', owner: 'vuejs', repo: 'pinia', url: 'https://github.com/vuejs/pinia', category: 'Vue' },
  { name: 'VitePress', owner: 'vuejs', repo: 'vitepress', url: 'https://github.com/vuejs/vitepress', category: 'Vue' },
  { name: 'Nuxt', owner: 'nuxt', repo: 'nuxt', url: 'https://github.com/nuxt/nuxt', category: 'Vue' },
  
  // JavaScript Frameworks
  { name: 'TypeScript', owner: 'microsoft', repo: 'TypeScript', url: 'https://github.com/microsoft/TypeScript', category: 'JavaScript' },
  { name: 'Next.js', owner: 'vercel', repo: 'next.js', url: 'https://github.com/vercel/next.js', category: 'JavaScript' },
  { name: 'Angular', owner: 'angular', repo: 'angular', url: 'https://github.com/angular/angular', category: 'JavaScript' },
  { name: 'Svelte', owner: 'sveltejs', repo: 'svelte', url: 'https://github.com/sveltejs/svelte', category: 'JavaScript' },
  { name: 'SvelteKit', owner: 'sveltejs', repo: 'kit', url: 'https://github.com/sveltejs/kit', category: 'JavaScript' },
  { name: 'Astro', owner: 'withastro', repo: 'astro', url: 'https://github.com/withastro/astro', category: 'JavaScript' },
  { name: 'Solid', owner: 'solidjs', repo: 'solid', url: 'https://github.com/solidjs/solid', category: 'JavaScript' },
  
  // Build Tools
  { name: 'Vite', owner: 'vitejs', repo: 'vite', url: 'https://github.com/vitejs/vite', category: 'Build Tools' },
  { name: 'Webpack', owner: 'webpack', repo: 'webpack', url: 'https://github.com/webpack/webpack', category: 'Build Tools' },
  { name: 'Turbopack', owner: 'vercel', repo: 'turborepo', url: 'https://github.com/vercel/turborepo', category: 'Build Tools' },
  { name: 'Babel', owner: 'babel', repo: 'babel', url: 'https://github.com/babel/babel', category: 'Build Tools' },
  
  // Testing
  { name: 'Jest', owner: 'jestjs', repo: 'jest', url: 'https://github.com/jestjs/jest', category: 'Testing' },
  { name: 'Cypress', owner: 'cypress-io', repo: 'cypress', url: 'https://github.com/cypress-io/cypress', category: 'Testing' },
  { name: 'Mocha', owner: 'mochajs', repo: 'mocha', url: 'https://github.com/mochajs/mocha', category: 'Testing' },
  { name: 'Chai', owner: 'chaijs', repo: 'chai', url: 'https://github.com/chaijs/chai', category: 'Testing' },
  { name: 'Supertest', owner: 'forwardemail', repo: 'supertest', url: 'https://github.com/forwardemail/supertest', category: 'Testing' },
  
  // State Management
  { name: 'Redux', owner: 'reduxjs', repo: 'redux', url: 'https://github.com/reduxjs/redux', category: 'State Management' },
  { name: 'Redux Toolkit', owner: 'reduxjs', repo: 'redux-toolkit', url: 'https://github.com/reduxjs/redux-toolkit', category: 'State Management' },
  { name: 'Zustand', owner: 'pmndrs', repo: 'zustand', url: 'https://github.com/pmndrs/zustand', category: 'State Management' },
  
  // Node.js & Backend
  { name: 'Node.js', owner: 'nodejs', repo: 'node', url: 'https://github.com/nodejs/node', category: 'Backend' },
  { name: 'Deno', owner: 'denoland', repo: 'deno', url: 'https://github.com/denoland/deno', category: 'Backend' },
  { name: 'Bun', owner: 'oven-sh', repo: 'bun', url: 'https://github.com/oven-sh/bun', category: 'Backend' },
  { name: 'Express', owner: 'expressjs', repo: 'express', url: 'https://github.com/expressjs/express', category: 'Backend' },
  { name: 'Fastify', owner: 'fastify', repo: 'fastify', url: 'https://github.com/fastify/fastify', category: 'Backend' },
  { name: 'Hono', owner: 'honojs', repo: 'hono', url: 'https://github.com/honojs/hono', category: 'Backend' },
  { name: 'Nitro', owner: 'nitrojs', repo: 'nitro', url: 'https://github.com/nitrojs/nitro', category: 'Backend' },
  
  // Express Middleware
  { name: 'Cors', owner: 'expressjs', repo: 'cors', url: 'https://github.com/expressjs/cors', category: 'Backend' },
  { name: 'Morgan', owner: 'expressjs', repo: 'morgan', url: 'https://github.com/expressjs/morgan', category: 'Backend' },
  { name: 'Multer', owner: 'expressjs', repo: 'multer', url: 'https://github.com/expressjs/multer', category: 'Backend' },
  { name: 'Helmet', owner: 'helmetjs', repo: 'helmet', url: 'https://github.com/helmetjs/helmet', category: 'Backend' },
  { name: 'Passport', owner: 'jaredhanson', repo: 'passport', url: 'https://github.com/jaredhanson/passport', category: 'Backend' },
  
  // Python
  { name: 'Django', owner: 'django', repo: 'django', url: 'https://github.com/django/django', category: 'Python' },
  { name: 'Flask', owner: 'pallets', repo: 'flask', url: 'https://github.com/pallets/flask', category: 'Python' },
  { name: 'pygame', owner: 'pygame', repo: 'pygame', url: 'https://github.com/pygame/pygame', category: 'Python' },
  
  // Databases & ORMs
  { name: 'Supabase', owner: 'supabase', repo: 'supabase', url: 'https://github.com/supabase/supabase', category: 'Database' },
  { name: 'Pocketbase', owner: 'pocketbase', repo: 'pocketbase', url: 'https://github.com/pocketbase/pocketbase', category: 'Database' },
  { name: 'Prisma', owner: 'prisma', repo: 'prisma', url: 'https://github.com/prisma/prisma', category: 'Database' },
  { name: 'Drizzle ORM', owner: 'drizzle-team', repo: 'drizzle-orm', url: 'https://github.com/drizzle-team/drizzle-orm', category: 'Database' },
  { name: 'Mongoose', owner: 'Automattic', repo: 'mongoose', url: 'https://github.com/Automattic/mongoose', category: 'Database' },
  { name: 'Sequelize', owner: 'sequelize', repo: 'sequelize', url: 'https://github.com/sequelize/sequelize', category: 'Database' },
  { name: 'mysql2', owner: 'sidorares', repo: 'node-mysql2', url: 'https://github.com/sidorares/node-mysql2', category: 'Database' },
  { name: 'PouchDB', owner: 'pouchdb', repo: 'pouchdb', url: 'https://github.com/pouchdb/pouchdb', category: 'Database' },
  { name: 'CouchDB', owner: 'apache', repo: 'couchdb', url: 'https://github.com/apache/couchdb', category: 'Database' },
  { name: 'CockroachDB', owner: 'cockroachdb', repo: 'cockroach', url: 'https://github.com/cockroachdb/cockroach', category: 'Database' },
  { name: 'NeDB', owner: 'louischatriot', repo: 'nedb', url: 'https://github.com/louischatriot/nedb', category: 'Database' },
  { name: 'Postgres', owner: 'postgres', repo: 'postgres', url: 'https://github.com/postgres/postgres', category: 'Database' },
  { name: 'DuckDB', owner: 'duckdb', repo: 'duckdb', url: 'https://github.com/duckdb/duckdb', category: 'Database' },
  { name: 'SQLite', owner: 'sqlite', repo: 'sqlite', url: 'https://github.com/sqlite/sqlite', category: 'Database' },
  
  // UI Frameworks
  { name: 'Material UI', owner: 'mui', repo: 'material-ui', url: 'https://github.com/mui/material-ui', category: 'UI' },
  { name: 'ShadCN UI', owner: 'shadcn-ui', repo: 'ui', url: 'https://github.com/shadcn-ui/ui', category: 'UI' },
  { name: 'Tailwind CSS', owner: 'tailwindlabs', repo: 'tailwindcss', url: 'https://github.com/tailwindlabs/tailwindcss', category: 'UI' },
  { name: 'DaisyUI', owner: 'saadeghi', repo: 'daisyui', url: 'https://github.com/saadeghi/daisyui', category: 'UI' },
  { name: 'Materialize CSS', owner: 'Dogfalo', repo: 'materialize', url: 'https://github.com/Dogfalo/materialize', category: 'UI' },
  { name: 'Quasar', owner: 'quasarframework', repo: 'quasar', url: 'https://github.com/quasarframework/quasar', category: 'UI' },
  { name: 'Ionic', owner: 'ionic-team', repo: 'ionic-framework', url: 'https://github.com/ionic-team/ionic-framework', category: 'UI' },
  { name: 'Milligram', owner: 'milligram', repo: 'milligram', url: 'https://github.com/milligram/milligram', category: 'UI' },
  { name: 'Reseter.css', owner: 'kkrishguptaa', repo: 'reseter.css', url: 'https://github.com/kkrishguptaa/reseter.css', category: 'UI' },
  
  // Animation & Graphics
  { name: 'Three.js', owner: 'mrdoob', repo: 'three.js', url: 'https://github.com/mrdoob/three.js', category: 'Graphics' },
  { name: 'D3', owner: 'd3', repo: 'd3', url: 'https://github.com/d3/d3', category: 'Graphics' },
  { name: 'Chart.js', owner: 'chartjs', repo: 'Chart.js', url: 'https://github.com/chartjs/Chart.js', category: 'Graphics' },
  { name: 'Recharts', owner: 'recharts', repo: 'recharts', url: 'https://github.com/recharts/recharts', category: 'Graphics' },
  { name: 'Highcharts', owner: 'highcharts', repo: 'highcharts', url: 'https://github.com/highcharts/highcharts', category: 'Graphics' },
  { name: 'P5.js', owner: 'processing', repo: 'p5.js', url: 'https://github.com/processing/p5.js', category: 'Graphics' },
  { name: 'PixiJS', owner: 'pixijs', repo: 'pixijs', url: 'https://github.com/pixijs/pixijs', category: 'Graphics' },
  { name: 'Animate.css', owner: 'animate-css', repo: 'animate.css', url: 'https://github.com/animate-css/animate.css', category: 'Animation' },
  { name: 'GSAP', owner: 'greensock', repo: 'GSAP', url: 'https://github.com/greensock/GSAP', category: 'Animation' },
  { name: 'Theatre.js', owner: 'theatre-js', repo: 'theatre', url: 'https://github.com/theatre-js/theatre', category: 'Animation' },
  { name: 'Parallax JS', owner: 'wagerfield', repo: 'parallax', url: 'https://github.com/wagerfield/parallax', category: 'Animation' },
  { name: 'Particles.js', owner: 'vincentgarreau', repo: 'particles.js', url: 'https://github.com/vincentgarreau/particles.js', category: 'Animation' },
  
  // Data Visualization
  { name: 'plotly.js', owner: 'plotly', repo: 'plotly.js', url: 'https://github.com/plotly/plotly.js', category: 'Visualization' },
  { name: 'react-plotly.js', owner: 'plotly', repo: 'react-plotly.js', url: 'https://github.com/plotly/react-plotly.js', category: 'Visualization' },
  
  // Desktop & Mobile
  { name: 'Electron', owner: 'electron', repo: 'electron', url: 'https://github.com/electron/electron', category: 'Desktop' },
  { name: 'Tauri', owner: 'tauri-apps', repo: 'tauri', url: 'https://github.com/tauri-apps/tauri', category: 'Desktop' },
  { name: 'Capacitor', owner: 'ionic-team', repo: 'capacitor', url: 'https://github.com/ionic-team/capacitor', category: 'Mobile' },
  { name: 'Cordova', owner: 'apache', repo: 'cordova', url: 'https://github.com/apache/cordova', category: 'Mobile' },
  
  // Development Tools
  { name: 'VS Code', owner: 'microsoft', repo: 'vscode', url: 'https://github.com/microsoft/vscode', category: 'Tools' },
  { name: 'Prettier', owner: 'prettier', repo: 'prettier', url: 'https://github.com/prettier/prettier', category: 'Tools' },
  { name: 'ESLint', owner: 'eslint', repo: 'eslint', url: 'https://github.com/eslint/eslint', category: 'Tools' },
  { name: 'Nodemon', owner: 'remy', repo: 'nodemon', url: 'https://github.com/remy/nodemon', category: 'Tools' },
  { name: 'Git', owner: 'git', repo: 'git', url: 'https://github.com/git/git', category: 'Tools' },
  { name: 'gh CLI', owner: 'cli', repo: 'cli', url: 'https://github.com/cli/cli', category: 'Tools' },
  { name: 'Coolify', owner: 'coollabsio', repo: 'coolify', url: 'https://github.com/coollabsio/coolify', category: 'Tools' },
  { name: 'Slidev', owner: 'slidevjs', repo: 'slidev', url: 'https://github.com/slidevjs/slidev', category: 'Tools' },
  { name: 'DrawDB', owner: 'drawdb-io', repo: 'drawdb', url: 'https://github.com/drawdb-io/drawdb', category: 'Tools' },
  { name: 'Excalidraw', owner: 'excalidraw', repo: 'excalidraw', url: 'https://github.com/excalidraw/excalidraw', category: 'Tools' },
  { name: 'dat.gui', owner: 'dataarts', repo: 'dat.gui', url: 'https://github.com/dataarts/dat.gui', category: 'Tools' },
  
  // Package Managers
  { name: 'npm/cli', owner: 'npm', repo: 'cli', url: 'https://github.com/npm/cli', category: 'Package Managers' },
  { name: 'yarn', owner: 'yarnpkg', repo: 'yarn', url: 'https://github.com/yarnpkg/yarn', category: 'Package Managers' },
  { name: 'pnpm', owner: 'pnpm', repo: 'pnpm', url: 'https://github.com/pnpm/pnpm', category: 'Package Managers' },
  
  // Utilities
  { name: 'Lodash', owner: 'lodash', repo: 'lodash', url: 'https://github.com/lodash/lodash', category: 'Utilities' },
  { name: 'Underscore', owner: 'jashkenas', repo: 'underscore', url: 'https://github.com/jashkenas/underscore', category: 'Utilities' },
  { name: 'Axios', owner: 'axios', repo: 'axios', url: 'https://github.com/axios/axios', category: 'Utilities' },
  { name: 'ky', owner: 'sindresorhus', repo: 'ky', url: 'https://github.com/sindresorhus/ky', category: 'Utilities' },
  { name: 'Zod', owner: 'colinhacks', repo: 'zod', url: 'https://github.com/colinhacks/zod', category: 'Utilities' },
  { name: 'Moment', owner: 'moment', repo: 'moment', url: 'https://github.com/moment/moment', category: 'Utilities' },
  { name: 'date-fns', owner: 'date-fns', repo: 'date-fns', url: 'https://github.com/date-fns/date-fns', category: 'Utilities' },
  { name: 'day.js', owner: 'iamkun', repo: 'dayjs', url: 'https://github.com/iamkun/dayjs', category: 'Utilities' },
  { name: 'dotenv', owner: 'motdotla', repo: 'dotenv', url: 'https://github.com/motdotla/dotenv', category: 'Utilities' },
  { name: 'formidable', owner: 'node-formidable', repo: 'formidable', url: 'https://github.com/node-formidable/formidable', category: 'Utilities' },
  { name: 'node-semver', owner: 'npm', repo: 'node-semver', url: 'https://github.com/npm/node-semver', category: 'Utilities' },
  { name: 'ZX', owner: 'google', repo: 'zx', url: 'https://github.com/google/zx', category: 'Utilities' },
  { name: 'Dragula', owner: 'bevacqua', repo: 'dragula', url: 'https://github.com/bevacqua/dragula', category: 'Utilities' },
  { name: 'React-Toastify', owner: 'fkhadra', repo: 'react-toastify', url: 'https://github.com/fkhadra/react-toastify', category: 'Utilities' },
  
  // Documentation & Markdown
  { name: 'Font Awesome', owner: 'FortAwesome', repo: 'Font-Awesome', url: 'https://github.com/FortAwesome/Font-Awesome', category: 'Documentation' },
  { name: 'Shiki', owner: 'shikijs', repo: 'shiki', url: 'https://github.com/shikijs/shiki', category: 'Documentation' },
  { name: 'Marked', owner: 'markedjs', repo: 'marked', url: 'https://github.com/markedjs/marked', category: 'Documentation' },
  { name: 'MathJax', owner: 'mathjax', repo: 'MathJax', url: 'https://github.com/mathjax/MathJax', category: 'Documentation' },
  
  // PDF & Documents
  { name: 'PDF.js', owner: 'mozilla', repo: 'pdf.js', url: 'https://github.com/mozilla/pdf.js', category: 'Documents' },
  { name: 'jsPDF', owner: 'parallax', repo: 'jsPDF', url: 'https://github.com/parallax/jsPDF', category: 'Documents' },
  
  // Collaboration & Communication
  { name: 'Mattermost', owner: 'mattermost', repo: 'mattermost', url: 'https://github.com/mattermost/mattermost', category: 'Collaboration' },
  { name: 'PeerJS', owner: 'peers', repo: 'peerjs', url: 'https://github.com/peers/peerjs', category: 'Collaboration' },
  
  // Static Site Generators
  { name: 'Gatsby', owner: 'gatsbyjs', repo: 'gatsby', url: 'https://github.com/gatsbyjs/gatsby', category: 'Static Site' },
  
  // Other Projects
  { name: 'SigNoz', owner: 'SigNoz', repo: 'signoz', url: 'https://github.com/SigNoz/signoz', category: 'Monitoring' },
  { name: 'Altair', owner: 'altair-graphql', repo: 'altair', url: 'https://github.com/altair-graphql/altair', category: 'GraphQL' },
  { name: 'Kap', owner: 'wulkano', repo: 'Kap', url: 'https://github.com/wulkano/Kap', category: 'Tools' },
  { name: 'Hyper', owner: 'vercel', repo: 'hyper', url: 'https://github.com/vercel/hyper', category: 'Terminal' },
  { name: 'Pug', owner: 'pugjs', repo: 'pug', url: 'https://github.com/pugjs/pug', category: 'Template Engine' },
  { name: 'Probot', owner: 'probot', repo: 'probot', url: 'https://github.com/probot/probot', category: 'GitHub Apps' },
  { name: 'DuckDuckGo Privacy Extension', owner: 'duckduckgo', repo: 'duckduckgo-privacy-extension', url: 'https://github.com/duckduckgo/duckduckgo-privacy-extension', category: 'Browser Extension' },
  { name: 'Collabora Online', owner: 'CollaboraOnline', repo: 'online', url: 'https://github.com/CollaboraOnline/online', category: 'Office Suite' },
  { name: 'Hermes', owner: 'facebook', repo: 'hermes', url: 'https://github.com/facebook/hermes', category: 'JavaScript Engine' },
  { name: 'libuv', owner: 'libuv', repo: 'libuv', url: 'https://github.com/libuv/libuv', category: 'Runtime' },
  { name: 'Octokit', owner: 'octokit', repo: 'octokit.js', url: 'https://github.com/octokit/octokit.js', category: 'GitHub API' },
  { name: 'ipx', owner: 'unjs', repo: 'ipx', url: 'https://github.com/unjs/ipx', category: 'Image Processing' },
  { name: 'template-express-mongodb', owner: 'root-kings', repo: 'template-express-mongodb', url: 'https://github.com/root-kings/template-express-mongodb', category: 'Templates' },
  { name: 'Vercel OG', owner: 'vercel', repo: 'og-image', url: 'https://github.com/vercel/og-image', category: 'OG Images' },
  { name: 'Vercel v0', owner: 'vercel', repo: 'v0-sdk', url: 'https://github.com/vercel/v0-sdk', category: 'AI' },
  { name: 'Gofr', owner: 'gofr-dev', repo: 'gofr', url: 'https://github.com/gofr-dev/gofr', category: 'Go Framework' },
  
  // TanStack
  { name: 'TanStack Query', owner: 'TanStack', repo: 'query', url: 'https://github.com/TanStack/query', category: 'TanStack' },
  { name: 'TanStack Form', owner: 'TanStack', repo: 'form', url: 'https://github.com/TanStack/form', category: 'TanStack' },
  { name: 'TanStack Table', owner: 'TanStack', repo: 'table', url: 'https://github.com/TanStack/table', category: 'TanStack' },
  { name: 'TanStack Router', owner: 'TanStack', repo: 'router', url: 'https://github.com/TanStack/router', category: 'TanStack' },
];

// Featured contributors to initialize
export const FEATURED_CONTRIBUTORS = [
  'aryanvbw',
  'id-87',
  'Parth10P',
];

// Helper function to get repository by name
export function getRepositoryByName(name: string): TrackedRepository | undefined {
  return TRACKED_REPOSITORIES.find(repo => 
    repo.name.toLowerCase() === name.toLowerCase() || 
    repo.repo.toLowerCase() === name.toLowerCase()
  );
}

// Helper function to get repositories by category
export function getRepositoriesByCategory(category: string): TrackedRepository[] {
  return TRACKED_REPOSITORIES.filter(repo => repo.category === category);
}

// Helper function to get all unique categories
export function getAllCategories(): string[] {
  const categories = new Set(TRACKED_REPOSITORIES.map(repo => repo.category).filter(Boolean));
  return Array.from(categories).sort();
}
