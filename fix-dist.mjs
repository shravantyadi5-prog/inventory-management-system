// fix-dist.mjs (Verbose)
import fs from 'fs';
import path from 'path';

const distDir = './dist';
const assetsDir = path.join(distDir, 'assets');

console.log('Dist Dir:', path.resolve(distDir));

if (!fs.existsSync(distDir)) {
    console.error('Dist directory not found!');
    process.exit(1);
}

// 1. Rename files to lowercase
const files = fs.readdirSync(assetsDir);
console.log(`Found ${files.length} files in assets`);
for (const file of files) {
    const oldPath = path.join(assetsDir, file);
    const newPath = path.join(assetsDir, file.toLowerCase());
    if (oldPath !== newPath) {
        fs.renameSync(oldPath, newPath);
        console.log(`Renamed: ${file} -> ${file.toLowerCase()}`);
    }
}

// 2. Fix references
function fixFile(filePath) {
    if (!fs.existsSync(filePath)) {
        console.error(`File not found: ${filePath}`);
        return;
    }
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;
    // Use a more robust regex that catches /assets/ with or without leading slash
    content = content.replace(/\/assets\/[^"'\s>]+/g, (match) => {
        const lower = match.toLowerCase();
        console.log(`  Replacing ${match} with ${lower}`);
        return lower;
    });

    if (content !== original) {
        fs.writeFileSync(filePath, content);
        console.log(`Updated refs in: ${filePath}`);
    } else {
        console.log(`No changes needed in: ${filePath}`);
    }
}

console.log('Fixing index.html...');
fixFile(path.join(distDir, 'index.html'));

console.log('Fixing assets...');
const fixedFiles = fs.readdirSync(assetsDir);
for (const file of fixedFiles) {
    if (file.endsWith('.js') || file.endsWith('.css')) {
        fixFile(path.join(assetsDir, file));
    }
}
