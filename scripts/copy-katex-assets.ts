import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const src = join(process.cwd(), 'node_modules', 'katex', 'dist');
const dest = join(process.cwd(), 'public', 'katex');

if (!existsSync(dest)) mkdirSync(dest, { recursive: true });

cpSync(join(src, 'katex.min.css'), join(dest, 'katex.min.css'));
cpSync(join(src, 'fonts'), join(dest, 'fonts'), { recursive: true });

console.log('KaTeX assets copied to public/katex/');
