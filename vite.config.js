import {defineConfig} from 'vite';
export default defineConfig({oxc:{jsx:{runtime:'automatic'}},build:{chunkSizeWarningLimit:1200},server:{port:5180,proxy:{'/api':'http://localhost:5178'}}});
